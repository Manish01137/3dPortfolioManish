import { pageMeta } from "@/lib/seo";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { WishCard } from "@/components/seasonal/WishCard";
import { GoalWall } from "@/components/seasonal/GoalWall";
import { FreeCheckButton } from "@/components/seasonal/FreeCheck";
import { WishLantern } from "@/components/seasonal/WishLantern";
import { ScratchCard } from "@/components/seasonal/ScratchCard";
import { Trends } from "@/components/seasonal/Trends";
import { WeekOnly } from "@/components/seasonal/WeekOnly";

export const metadata = pageMeta({
  title: "Happy 2027: make your New Year card",
  description: "Make a free Happy New Year 2027 card for your business in seconds, and add your 2027 business goal to the wall.",
  path: "/2027",
});

export default function NewYearPage() {
  return (
    <>
      <section className="container-x pt-40">
        <Eyebrow>Happy New Year</Eyebrow>
        <h1 className="font-display mt-6 max-w-4xl text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
          Make your <span className="ny-gold-text">2027</span> card in 10 seconds.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">Type your business name, pick a style and share it with your customers. Free, and nothing leaves your phone.</p>
      </section>
      <section id="card" aria-label="New Year card maker" className="container-x scroll-mt-24 py-16">
        <WishCard />
      </section>
      <WeekOnly>
        <section aria-labelledby="lantern-title" className="border-t border-line">
          <div className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
            <div id="lantern" className="scroll-mt-24">
              <Eyebrow>Wish lantern</Eyebrow>
              <h2 id="lantern-title" className="t-h2 mt-6">Make a wish for your business.</h2>
              <p className="mt-4 max-w-md text-muted">Type it and let it float up. Nothing is saved; it's just for you.</p>
              <div className="mt-8"><WishLantern /></div>
            </div>
            <div id="scratch" className="scroll-mt-24">
              <Eyebrow>Gold scratch card</Eyebrow>
              <p className="mt-4 text-muted">Everyone wins. Scratch to see your free 2027 reward.</p>
              <div className="mt-6"><ScratchCard /></div>
            </div>
          </div>
        </section>
      </WeekOnly>
      <section aria-labelledby="goals-title" className="border-t border-line">
        <div className="container-x py-20">
          <Eyebrow>2027 goal wall</Eyebrow>
          <h2 id="goals-title" className="t-h2 mt-6 max-w-3xl">What will your business do in 2027?</h2>
          <p className="mt-4 max-w-xl text-muted">Post one goal. Seeing it written down is the first step.</p>
          <div className="mt-12"><GoalWall /></div>
        </div>
      </section>
      <Trends />
      <section className="container-x pb-28">
        <div className="flex flex-col gap-6 rounded-2xl border border-line p-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-2xl font-semibold tracking-tight">Want your website ready for 2027?</p>
          <FreeCheckButton />
        </div>
      </section>
    </>
  );
}
