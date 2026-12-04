import { DesignSystemHeader } from './DesignSystemHeader';
import { SectionNav } from './SectionNav';
import { BrandSection } from '../_sections/BrandSection';
import { ColorSection } from '../_sections/ColorSection';
import { TypographySection } from '../_sections/TypographySection';
import { LayoutSection } from '../_sections/LayoutSection';
import { ButtonSection } from '../_sections/ButtonSection';
import { FormSection } from '../_sections/FormSection';
import { CardSection } from '../_sections/CardSection';
import { PatternSection } from '../_sections/PatternSection';
import { NavigationSection } from '../_sections/NavigationSection';
import { OverlaySection } from '../_sections/OverlaySection';
import { TableSection } from '../_sections/TableSection';
import { IconSection } from '../_sections/IconSection';
import { EffectSection } from '../_sections/EffectSection';
import { MotionSection } from '../_sections/MotionSection';
import { StateSection } from '../_sections/StateSection';
import { InventorySection } from '../_sections/InventorySection';

/** Повний документ дизайн-системи: обкладинка, зміст і 16 розділів. */
export function DesignSystemBody() {
  return (
    <div className="mx-auto max-w-container px-4 py-10 md:py-16">
      <DesignSystemHeader />
      <div className="mt-10 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
        <SectionNav />
        <div className="flex min-w-0 flex-col gap-12">
          <BrandSection />
          <ColorSection />
          <TypographySection />
          <LayoutSection />
          <ButtonSection />
          <FormSection />
          <CardSection />
          <PatternSection />
          <NavigationSection />
          <OverlaySection />
          <TableSection />
          <IconSection />
          <EffectSection />
          <MotionSection />
          <StateSection />
          <InventorySection />
        </div>
      </div>
    </div>
  );
}
