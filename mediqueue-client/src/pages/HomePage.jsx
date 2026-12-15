import { useDynamicTitle } from '../components/common/DynamicTitle';
import { BannerSlider } from '../components/home/BannerSlider';
import { AvailableTutorsSection } from '../components/home/AvailableTutorsSection';
import { ExtraHomeSections } from '../components/home/ExtraHomeSections';

export function HomePage() {
  useDynamicTitle('Home');

  return (
    <div>
      <BannerSlider />
      <AvailableTutorsSection />
      <ExtraHomeSections />
    </div>
  );
}
