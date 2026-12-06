import { createFileRoute } from "@tanstack/react-router";
import { SIGN_IN_PHOTO_NOTICE } from "@/avatar/signInPhotoNotice";

/**
 * THE SIGN-IN PHOTO NOTICE PAGE (owner order 2026-12-06
 * ~16:03 CST): the full legal disclosure behind the link at
 * the snapshot step — what is taken, why, who can see it, how
 * it is kept, how long, and how to reach the company. Nothing
 * more: the public learns the practice and the reason, never
 * how anything inside works. Plain page, readable on a phone,
 * in the house black, gold, and red.
 */
export const Route = createFileRoute("/sign-in-photo-notice")({
  component: SignInPhotoNoticePage,
  head: () => ({
    meta: [
      { title: "Privacy & sign-in photo notice — IEM Corporation" },
      {
        name: "description",
        content:
          "Why IEM Corporation takes a photo at sign-in, who can see it, and how it is kept.",
      },
    ],
  }),
});

function SignInPhotoNoticePage() {
  return (
    <main className="photo-notice">
      <p className="photo-notice__company">IEM Corporation</p>
      <h1>{SIGN_IN_PHOTO_NOTICE.title}</h1>
      <p>{SIGN_IN_PHOTO_NOTICE.intro}</p>
      {SIGN_IN_PHOTO_NOTICE.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
      <p className="photo-notice__back">
        <a href="/avatar">← Back to sign in</a>
      </p>
    </main>
  );
}
