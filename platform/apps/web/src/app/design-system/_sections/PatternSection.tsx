import { Section } from '../_components/Section';
import { PatternDemo } from '../_interactive/PatternDemo';
import { PatternSurfaces } from '../_interactive/PatternSurfaces';

/** Доменні патерни запису з @fade/ui, не локальні копії екрана. */
export function PatternSection() {
  return (
    <Section
      id="patterns"
      title="Патерни запису"
      intro="Складені з примітивів під домен. SlotPicker, ChoiceTile, CalendarDay і ChatBubble одні на сайті, в адмінці та в застосунку."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <PatternDemo />
        <div className="lg:col-span-2">
          <PatternSurfaces />
        </div>
      </div>
    </Section>
  );
}
