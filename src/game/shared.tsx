import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Check, Star, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import type { Illustration } from "./illustrations";
export function Stars({ count, max = 3 }: { count: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${count} of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} className={i < count ? "star-earned" : "star-empty"} />
      ))}
    </span>
  );
}
export function AcademyModal({
  title,
  description,
  children,
  open,
  onClose,
  container,
}: {
  title: string;
  description: string;
  children: ReactNode;
  open: boolean;
  onClose: () => void;
  container: HTMLElement | null;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="academy-modal-overlay" />
        <Dialog.Content className="academy-modal">
          <Dialog.Title className="modal-title">{title}</Dialog.Title>
          <Dialog.Description className="modal-description">{description}</Dialog.Description>
          <div className="modal-body">{children}</div>
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" className="modal-close" aria-label="Close dialog">
              <X />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function StoryPanel({
  art,
  eyebrow,
  title,
  children,
  action,
  onAction,
  onBack,
}: {
  art: Illustration;
  eyebrow: string;
  title: string;
  children: ReactNode;
  action: string;
  onAction: () => void;
  onBack: () => void;
}) {
  return (
    <section className="story-view">
      <div className="story-illustration">
        <ArtImage art={art} eager />
        <span className="illustration-caption">Every great adventure starts together.</span>
      </div>
      <div className="story-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <div className="story-text">{children}</div>
        <div className="story-actions">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft /> Back to map
          </Button>
          <Button variant="adventure" onClick={onAction}>
            {action}
            <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
export function StatusMark({ complete }: { complete: boolean }) {
  return (
    <span className={complete ? "status-mark complete" : "status-mark"}>
      {complete ? <Check size={16} /> : "•"}
    </span>
  );
}
