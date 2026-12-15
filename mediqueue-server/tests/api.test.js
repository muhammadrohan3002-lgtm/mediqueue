const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { app, ensureReady } = require('../src/app');
const { closeDB, getCollection, parseDbId } = require('../src/config/db');

const TEST_DB_BACKUP = path.join(__dirname, '..', 'data', 'local-db.json');

async function runTests() {
  let server;
  let originalLocalDb = null;
  let testEmail = null;
  let createdBookingId = null;
  const createdTutorIds = [];
  if (fs.existsSync(TEST_DB_BACKUP)) {
    originalLocalDb = fs.readFileSync(TEST_DB_BACKUP, 'utf8');
  }

  try {
    await ensureReady();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    async function api(route, options = {}) {
      const res = await fetch(`${baseUrl}${route}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        method: options.method || 'GET',
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
      const data = await res.json();
      return { status: res.status, data };
    }

    // 1. Health & $limit=6
    const health = await api('/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);

    const featured = await api('/tutors?limit=6');
    assert.equal(featured.status, 200);
    assert.equal(featured.data.length, 6, 'Expected $limit=6 to return 6 tutors');

    // 2. $regex case-insensitive search
    const searchRes = await api('/tutors?search=rafiq');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.some((t) => t.tutorName.includes('Rafiqul')));

    // 3. Auth: register validation, duplicate email rejection, login & /auth/me
    testEmail = `student_${Date.now()}@mediqueue.test`;
    const shortPwdReg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Test Student', email: testEmail, password: '123', confirmPassword: '123' },
    });
    assert.equal(shortPwdReg.status, 400);

    const mismatchReg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Test Student', email: testEmail, password: 'password123', confirmPassword: 'password456' },
    });
    assert.equal(mismatchReg.status, 400);

    const goodReg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Test Student', email: testEmail, password: 'password123', confirmPassword: 'password123' },
    });
    assert.equal(goodReg.status, 201);
    assert.equal(goodReg.data.user.email, testEmail);
    assert.equal(goodReg.data.user.passwordHash, undefined);
    assert.equal(goodReg.data.user.password, undefined);

    const dupReg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Test Student', email: testEmail, password: 'password123', confirmPassword: 'password123' },
    });
    assert.equal(dupReg.status, 409);

    const badLogin = await api('/auth/login', {
      method: 'POST',
      body: { email: testEmail, password: 'wrongpassword' },
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await api('/auth/login', {
      method: 'POST',
      body: { email: testEmail, password: 'password123' },
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.data.token);
    assert.equal(goodLogin.data.user.email, testEmail);
    assert.equal(goodLogin.data.user.passwordHash, undefined);
    assert.equal(goodLogin.data.user.password, undefined);

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${goodLogin.data.token}` },
    });
    const meData = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meData.email, testEmail);
    assert.equal(meData.passwordHash, undefined);

    // Verify stored user document uses bcrypt hash and has no plain-text password
    const storedUser = await getCollection('users').findOne({ email: testEmail });
    assert.ok(storedUser);
    assert.equal(storedUser.password, undefined);
    assert.match(storedUser.passwordHash, /^\$2[aby]\$/);

    // 4. Add Tutor, My Tutors, Update Tutor
    const todayStr = new Date().toISOString().slice(0, 10);
    const createTutor = await api('/tutors', {
      method: 'POST',
      body: {
        tutorName: 'Prof. Zaman Kabir',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        subject: 'Mathematics',
        availableSchedule: 'Sun - Thu 5:00 PM - 8:00 PM',
        hourlyFee: 40,
        totalSlot: 1,
        sessionStartDate: todayStr,
        institutionExperience: 'BUET • 5 Years',
        location: 'Dhaka',
        teachingMode: 'Online',
      },
    });
    assert.equal(createTutor.status, 201);
    const createdId = createTutor.data.tutor._id;
    createdTutorIds.push(createdId);

    const myTutors = await api('/my-tutors');
    assert.equal(myTutors.status, 200);
    assert.ok(myTutors.data.some((t) => t._id === createdId));

    const tutorDetails = await api(`/tutors/${createdId}`);
    assert.equal(tutorDetails.status, 200);
    assert.equal(tutorDetails.data._id, createdId);

    // 4. Date filter $gte / $lte
    const dateFiltered = await api(`/tutors?startDate=${todayStr}&endDate=${todayStr}`);
    assert.equal(dateFiltered.status, 200);
    assert.ok(dateFiltered.data.some((t) => t._id === createdId));

    // 5. Book last slot -> decrements to 0 and shows full message
    const bookLast = await api('/bookings', {
      method: 'POST',
      body: {
        tutorId: createdId,
        studentName: 'Test Student',
        studentEmail: 'student@example.com',
        phone: '+8801700000000',
        clientDate: todayStr,
      },
    });
    assert.equal(bookLast.status, 201);
    createdBookingId = bookLast.data.booking._id;
    assert.equal(bookLast.data.remainingSlots, 0);
    assert.match(bookLast.data.booking.sessionToken, /^MQ-[A-F0-9]{6}$/);
    assert.equal(bookLast.data.message, 'This session is fully booked. You can’t join at the moment.');

    // 6. Booking when totalSlot === 0 is blocked
    const bookEmpty = await api('/bookings', {
      method: 'POST',
      body: {
        tutorId: createdId,
        studentName: 'Test Student',
        phone: '+8801700000000',
        clientDate: todayStr,
      },
    });
    assert.equal(bookEmpty.status, 400);
    assert.equal(bookEmpty.data.message, 'No available slots left.');

    // 7. Booking before sessionStartDate is blocked
    const futureDate = new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10);
    const futureTutor = await api('/tutors', {
      method: 'POST',
      body: {
        tutorName: 'Future Tutor',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        subject: 'Physics',
        availableSchedule: 'Mon 6:00 PM',
        hourlyFee: 30,
        totalSlot: 3,
        sessionStartDate: futureDate,
        institutionExperience: 'DU • 3 Years',
        location: 'Dhaka',
        teachingMode: 'Online',
      },
    });
    assert.equal(futureTutor.status, 201);
    createdTutorIds.push(futureTutor.data.tutor._id);

    const bookFuture = await api('/bookings', {
      method: 'POST',
      body: {
        tutorId: futureTutor.data.tutor._id,
        studentName: 'Test Student',
        phone: '+8801700000000',
        clientDate: todayStr,
      },
    });
    assert.equal(bookFuture.status, 400);
    assert.equal(bookFuture.data.message, 'Booking is not available yet for this tutor');

    // 8. Cancel booking PATCH
    const cancelRes = await api(`/bookings/${bookLast.data.booking._id}`, {
      method: 'PATCH',
      body: { bookStatus: 'cancelled' },
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.booking.bookStatus, 'cancelled');

    // 9. Delete created tutors
    const del1 = await api(`/tutors/${createdId}`, { method: 'DELETE' });
    assert.equal(del1.status, 200);
    const del2 = await api(`/tutors/${futureTutor.data.tutor._id}`, { method: 'DELETE' });
    assert.equal(del2.status, 200);

    console.log('All MediQueue server integration tests passed!');
  } finally {
    try {
      if (testEmail) {
        await getCollection('users').deleteOne({ email: testEmail }).catch(() => {});
      }
      if (createdBookingId) {
        await getCollection('bookings').deleteOne({ _id: parseDbId(createdBookingId) }).catch(() => {});
      }
      for (const tid of createdTutorIds) {
        await getCollection('tutors').deleteOne({ _id: parseDbId(tid) }).catch(() => {});
      }
    } catch {
      // Ignore cleanup errors if DB was never initialized
    }
    if (server) server.close();
    await closeDB().catch(() => {});
    if (originalLocalDb !== null) {
      fs.writeFileSync(TEST_DB_BACKUP, originalLocalDb);
    } else if (fs.existsSync(TEST_DB_BACKUP)) {
      fs.unlinkSync(TEST_DB_BACKUP);
    }
  }
}

runTests().catch((err) => {
  console.error('Test failure:', err);
  process.exit(1);
});
