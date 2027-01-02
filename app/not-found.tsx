import { Button } from "@/components/ui/Button";
import { PageIntro } from "@/components/work/PageIntro";

export default function NotFound() {
  return (
    <>
      <PageIntro eyebrow="Error 404" title={<>Wrong <br />turn.</>} lead="This page does not exist, or it has moved." />
      <div className="container-x flex flex-wrap gap-3 pb-[var(--section)]">
        <Button href="/" variant="solid">Back home</Button>
        <Button href="/work">See the work</Button>
      </div>
    </>
  );
}
