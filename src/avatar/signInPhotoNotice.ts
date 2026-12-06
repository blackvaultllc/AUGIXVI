/**
 * THE SIGN-IN PHOTO NOTICE — the legal disclosure standing at
 * the door (owner order 2026-12-06 ~16:03 CST).
 *
 * His words: make sure the legal disclosure is there for
 * everyone, to protect the company and explain why the photo
 * is taken — and keep the rest private. "We don't want the
 * public to know that much information."
 *
 * So this text says ONLY what the practice is and why: a photo
 * is taken at sign-in, it is kept with the account's security
 * record, and authorized security personnel of IEM Corporation
 * review it. Nothing here speaks of how anything works inside
 * — no systems, no records technology, no thresholds, nothing
 * to learn the shape of the house from. The words are the
 * practice as it truly is: the photo is a stored picture a
 * person reviews. There is NO automated face recognition and
 * NO biometric matching in this system, and the notice says
 * so plainly, because that is the truth of it.
 *
 * The text lives in ONE constant, like LOGIN_DISCLAIMER, so an
 * exact-text swap later is a one-place change. The short notice
 * stands at the snapshot step on the sign-in card; the full
 * notice stands on its own page (/sign-in-photo-notice).
 *
 * Plain TS, no I/O.
 */

export interface SignInPhotoNoticeSection {
  heading: string;
  body: string;
}

export const SIGN_IN_PHOTO_NOTICE = {
  /** The link's label, everywhere it stands. */
  linkLabel: "Privacy & sign-in photo notice",
  /** The page the full notice stands on. */
  path: "/sign-in-photo-notice",
  /**
   * The short notice at the snapshot step — read before the
   * snapshot is taken. Taking the snapshot after reading it is
   * the consent shape of this door.
   */
  shortNotice:
    "Before you sign in, IEM Corporation takes one photo of the person signing in and keeps it with the account's security record. It protects your account and our company, and only our authorized security personnel can see it.",
  title: "Privacy & sign-in photo notice",
  intro:
    "This notice is from IEM Corporation. It explains the photo we take when you sign in, why we take it, and who can see it.",
  sections: [
    {
      heading: "What we take",
      body: "When you sign in, we take one photo of the person signing in, together with the date and time of the sign-in. Taking the snapshot is part of signing in: once your snapshot is submitted, the sign-in fields open. The photo is kept with your account's security record.",
    },
    {
      heading: "Why we take it",
      body: "We take the photo to protect your account and our company. It lets our security personnel confirm that an account is being used by the person it belongs to, and look into it if an account is ever used by someone it does not belong to.",
    },
    {
      heading: "Who can see it",
      body: "Only authorized security personnel of IEM Corporation can see sign-in photos, and a person reviews them. We do not run automated face recognition on sign-in photos, and no photo is ever matched by a machine.",
    },
    {
      heading: "How it is kept",
      body: "Sign-in photos are stored securely as part of your account's security record. We never sell them, and we never share them with advertisers or the public.",
    },
    {
      heading: "How long we keep them",
      body: "We keep sign-in photos for as long as your account is open, as part of the security records that go with the account.",
    },
    {
      heading: "Questions",
      body: "If you have questions about this notice or about a sign-in photo, contact IEM Corporation through the channel you normally use to reach the company about your account.",
    },
  ] as SignInPhotoNoticeSection[],
};
