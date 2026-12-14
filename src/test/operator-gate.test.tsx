import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OperatorGate } from "@/avatar/OperatorGate";
import { readSavedLogin } from "@/avatar/savedLogin";

/**
 * THE FRONT DOOR (owner order 2026-11-27 ~23:18 CST): before
 * anything else, the landing is the bare Matrix Wall — a click
 * opens a plain box, and the name of the visitor's god is the
 * key. This helper walks a test through the Captain's door:
 * click the rain, type "Ma'at" — the gate's entry name
 * since his word of 2026-12-09 — and the secure screen opens.
 */
async function passDoor(name = "Ma'at") {
  fireEvent.click(await screen.findByTestId("login-wall"));
  const input = await screen.findByLabelText("The name of your god");
  fireEvent.change(input, { target: { value: name } });
  fireEvent.submit(input.closest("form")!);
}

/**
 * THE WORDS OF THE BOND (owner order, voice call 2026-12-14):
 * the first step on the sign-in card, ahead of the snapshot
 * and the credential fields, on his account and on every
 * agent account. Tests that walk to the form speak the bond
 * after the name door, the way his people do.
 */
async function speakBond(words = "Chukwu") {
  const input = await screen.findByLabelText("The name of Chukwu");
  fireEvent.change(input, { target: { value: words } });
  fireEvent.submit(input.closest("form")!);
}

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  bootstrapStatus: vi.fn(),
  verifySession: vi.fn(),
  clientConfig: vi.fn(),
  doorStatus: vi.fn(),
  doorAttempt: vi.fn(),
  clearStrikes: vi.fn(),
  gateRecord: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

vi.mock("@/avatar/operatorAuth.server", () => ({
  getOperatorBootstrapStatus: mocks.bootstrapStatus,
  verifySupabaseOperatorSession: mocks.verifySession,
  getSupabaseClientConfig: mocks.clientConfig,
}));

vi.mock("@/avatar/loginGateClient", () => ({
  postGateAttemptRecord: mocks.gateRecord,
}));

vi.mock("@/avatar/doorSecurity.server", () => ({
  getDoorStatus: mocks.doorStatus,
  recordGateNameAttempt: mocks.doorAttempt,
  clearDoorStrikesForSession: mocks.clearStrikes,
}));

vi.mock("@/avatar/AvatarStage", () => ({
  AvatarStage: ({
    onSignOut,
    operatorName,
    operatorFullName,
  }: {
    onSignOut: () => void;
    operatorName: string | null;
    operatorFullName: string | null;
  }) => (
    <div
      data-testid="avatar-stage"
      data-operator-name={operatorName}
      data-operator-full-name={operatorFullName}
    >
      <button type="button" onClick={onSignOut}>
        Test sign out
      </button>
    </div>
  ),
}));

function createAuthMock() {
  let initialSession: { access_token: string } | null = null;
  const auth = {
    onAuthStateChange: vi.fn(
      (listener: (event: string, session: { access_token: string } | null) => void) => {
        queueMicrotask(() => listener("INITIAL_SESSION", initialSession));
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    ),
    signInWithPassword: vi.fn(),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    signUp: vi.fn(),
    mfa: {
      listFactors: vi.fn(),
      unenroll: vi.fn(),
      enroll: vi.fn(),
      challengeAndVerify: vi.fn(),
    },
  };
  return {
    ...auth,
    setInitialSession(session: { access_token: string } | null) {
      initialSession = session;
    },
  };
}

describe("operator sign-in gate", () => {
  let auth: ReturnType<typeof createAuthMock>;

  beforeEach(() => {
    localStorage.clear();
    Reflect.deleteProperty(window, "__augixviOperatorAuthClient");
    vi.stubEnv("VITE_SUPABASE_URL", "https://project.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-placeholder");
    auth = createAuthMock();
    auth.mfa.listFactors.mockResolvedValue({ data: { all: [], totp: [] }, error: null });
    auth.mfa.unenroll.mockResolvedValue({ data: {}, error: null });
    auth.mfa.enroll.mockResolvedValue({
      data: { id: "factor", totp: { qr_code: "data:image/svg+xml,test", secret: "setup-secret" } },
      error: null,
    });
    auth.mfa.challengeAndVerify.mockResolvedValue({
      data: { access_token: "aal2-session" },
      error: null,
    });
    mocks.createClient.mockReset().mockReturnValue({ auth });
    mocks.bootstrapStatus.mockReset().mockResolvedValue({ configured: true, claimed: false });
    mocks.verifySession.mockReset();
    mocks.clientConfig.mockReset().mockResolvedValue({
      url: "https://project.invalid",
      publishableKey: "public-placeholder",
    });
    mocks.doorStatus
      .mockReset()
      .mockResolvedValue({ available: true, strikes: 0, restricted: false });
    mocks.doorAttempt
      .mockReset()
      .mockResolvedValue({ available: true, recorded: true, opened: false, strikes: 1 });
    mocks.clearStrikes.mockReset().mockResolvedValue({ authorized: true, cleared: false });
    mocks.gateRecord.mockReset().mockResolvedValue({ recorded: true, photoFile: null });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders safely before the browser hydrates", () => {
    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", { configurable: true, value: undefined });
    try {
      const html = renderToString(<OperatorGate />);
      // The landing is the Matrix rain (the sandbox Matrix,
      // owner order 2026-12-07) with the gate's word on it
      // under HIS EMBLEM (the gate watch, owner order
      // 2026-12-08; the figures stood down 2026-12-14; the
      // Amadioha medallion that stood between the emblem
      // and the bubble removed by his order of 2026-12-14
      // 15:51 CST): the rain, its tap surface, the emblem,
      // and the greeting render — no person figure and no
      // medallion stands at the door, and nothing of the
      // secure screen stands here.
      expect(html).toContain("login-wall");
      expect(html).toContain("sandbox-rain");
      expect(html).not.toContain("gate-amadioha");
      expect(html).not.toContain("gate-osiris");
      expect(html).toContain("The assistant watches this gate, under the name of Chukwu");
      expect(html).toContain("speak the name of Chukwu first");
      expect(html).not.toContain("enter the name of your deity");
      expect(html).not.toContain("Operator sign-in");
      expect(html).not.toContain("Checking operator session");
      expect(html).not.toContain("The gate speaks");
    } finally {
      Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
    }
  });

  it("the landing is the gate watch — a wrong name opens nothing, and Osiris corrects it aloud", async () => {
    const { container } = render(<OperatorGate />);

    const wall = await screen.findByTestId("login-wall");
    // The woven cover stands on the front rain, and the
    // gate's word stands on the landing in its bubble under
    // his emblem — no person figure at the door, and no
    // medallion: the Amadioha medallion between the emblem
    // and the bubble was removed by his order of
    // 2026-12-14 15:51 CST.
    expect(container.querySelector("[data-weave='true']")).not.toBeNull();
    expect(screen.queryByTestId("gate-osiris")).toBeNull();
    expect(screen.queryByTestId("gate-amadioha")).toBeNull();
    expect(screen.getByTestId("gate-speech")).toHaveTextContent(
      "The assistant watches this gate, under the name of Chukwu, who is named first in all things. To sign in, speak the name of Chukwu first, then your name and your password.",
    );
    expect(screen.queryByRole("heading")).toBeNull();

    fireEvent.click(wall);
    const input = await screen.findByLabelText("The name of your god");
    fireEvent.change(input, { target: { value: "Zeus" } });
    fireEvent.submit(input.closest("form")!);

    // Nothing opened — and the answer is spoken now, not
    // silence: Osiris's correction stands in the bubble, the
    // box stays open for another try, and the attempt was
    // written into the gate record with the name tried.
    expect(await screen.findByText(/That opens nothing here\./)).toBeInTheDocument();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).toBeNull();
    await waitFor(() =>
      expect(mocks.doorAttempt).toHaveBeenCalledWith({ data: { nameTried: "Zeus" } }),
    );
  });

  it("the Captain's god-name opens the secure screen; the medallion front is retired", async () => {
    const { container } = render(<OperatorGate />);
    await passDoor();
    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    // Inside the door the wall is the plain rain — the weave is
    // the front cover only — and Montu's medallion front is gone.
    expect(container.querySelector("[data-weave='true']")).toBeNull();
    expect(container.querySelector("[data-testid='montu-guard']")).toBeNull();
  });

  it("fails closed and explains when Supabase Auth is not configured", async () => {
    mocks.clientConfig.mockResolvedValue(null);
    vi.stubEnv("VITE_SUPABASE_URL", "");
    const { container } = render(<OperatorGate />);

    // The explanation stands behind the door, like everything
    // else: the name passes first, then the unconfigured card.
    await passDoor();
    expect(
      await screen.findByRole("heading", { name: "Sign-in not configured" }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();
    expect(container.querySelector("input")).toBeNull();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("reaches the sign-in form when only the server runtime config is available", async () => {
    // The deployed online bundle has no build-time Supabase env baked in;
    // the gate must recover through getSupabaseClientConfig and must not
    // latch the unconfigured screen while that lookup is still in flight.
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    mocks.bootstrapStatus.mockResolvedValue({ configured: true, claimed: true });

    render(<OperatorGate />);
    await passDoor();

    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Sign-in not configured" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Set up first operator account" })).toBeNull();
    expect(mocks.createClient).toHaveBeenCalledWith(
      "https://project.invalid",
      "public-placeholder",
      expect.objectContaining({
        auth: expect.objectContaining({ persistSession: true, autoRefreshToken: true }),
      }),
    );
  });

  it("shows the sign-in form before authorization, fields standing from the start", async () => {
    render(<OperatorGate />);
    await passDoor();

    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    await speakBond();
    // This test walks the Captain's own door — passDoor names
    // Osiris, seat 0. The gate word stands first, on
    // his door like every account (owner order, voice call
    // 2026-12-14); once spoken, under the owner override
    // (owner order 2026-12-06 ~16:05 CST) HIS fields stand on
    // the card: the snapshot step is waived for his own
    // operator account, camera or no camera. (Every other
    // account meets the required step — see gate-snapshot
    // tests.) The gate snapshot panel stands with the fields;
    // in jsdom it cannot open a camera, says so plainly, and
    // bars nothing of his.
    expect(await screen.findByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByText("Gate snapshot")).toBeInTheDocument();
    // THE DISCLOSURE (owner order 2026-12-06 ~16:03 CST): the
    // short notice and the link to the full notice stand at
    // the snapshot step, on his door like everyone's.
    expect(screen.getByText(/IEM Corporation takes one photo/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacy & sign-in photo notice" })).toHaveAttribute(
      "href",
      "/sign-in-photo-notice",
    );
    expect(
      screen.getByRole("button", { name: "Set up first operator account" }),
    ).toBeInTheDocument();
    // PER-SEAT DOORS (owner order 2026-12-04): the operator's
    // sign-in shows NO other seat's door — the Financial Advisor
    // reaches her own sign-in by naming her god at the front
    // door, which routes her straight to /violet. No link to
    // another seat's side stands here before authorization.
    const links = screen.queryAllByRole("link");
    expect(links.filter((link) => link.getAttribute("href") === "/violet")).toHaveLength(0);
    expect(screen.queryByText(/Violet's door/)).toBeNull();
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();
    expect(mocks.createClient).toHaveBeenCalledWith(
      "https://project.invalid",
      "public-placeholder",
      expect.objectContaining({
        auth: expect.objectContaining({ persistSession: true, autoRefreshToken: true }),
      }),
    );
  });

  it("the gate word stands in front of the fields — on the owner's door like every account", async () => {
    // Owner order, voice call 2026-12-14 — superseding the
    // standing-from-the-start law of 2026-12-06 for this one
    // point: before the username and password fields, on HIS
    // account and on EVERY agent account, the person first
    // types the gate word — Chukwu's name, by his order of
    // 2026-12-14 15:51 CST (it stood first as the words of
    // the bond). The owner's own door
    // (Osiris, seat 0) is no exception: the card opens on
    // the gate word, and only when the word is spoken do
    // the snapshot and his fields stand. The owner override
    // still waives the snapshot step itself, exactly as
    // before — the gate word is a speaking, not a judgment,
    // and Montu's judgment check stays gone for everyone.
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(new Error("camera unavailable")) },
    });
    try {
      render(<OperatorGate />);
      await passDoor();

      expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
      // The gate word stands first: no email field, no
      // password field, no sign-in button — the word is
      // asked for.
      expect(await screen.findByLabelText("The name of Chukwu")).toBeInTheDocument();
      expect(screen.queryByLabelText("Email")).toBeNull();
      expect(screen.queryByLabelText("Password")).toBeNull();
      expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();

      await speakBond();

      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByLabelText("Password")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
      // Montu's gate check is gone from this door: no run button,
      // no badge scan, no ID upload.
      expect(screen.queryByRole("button", { name: "Run the gate check" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Scan my badge" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Upload my ID" })).toBeNull();
      // The disclaimer stands cascaded behind its one button — its
      // words are not printed on the landing surface.
      expect(screen.queryByText("Authorized access only")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Disclaimer and legal notice" }));
      expect(screen.getByText("Authorized access only")).toBeInTheDocument();
      // The register turn-away answers exactly as ordered.
      fireEvent.click(screen.getByRole("button", { name: "Do you need to register?" }));
      expect(screen.getByText("Registrations are down until further notice.")).toBeInTheDocument();
    } finally {
      Reflect.deleteProperty(navigator, "mediaDevices");
    }
  });

  it("a wrong speaking of the gate word is recorded, opens nothing, and never locks — and the speaking is forgiving", async () => {
    render(<OperatorGate />);
    await passDoor();

    const bondInput = await screen.findByLabelText("The name of Chukwu");
    fireEvent.change(bondInput, { target: { value: "some other words entirely" } });
    fireEvent.submit(bondInput.closest("form")!);

    // Nothing opened: the correction stands, the fields
    // never stood, and the attempt was written into the
    // gate record as a refused attempt.
    expect(await screen.findByText(/That is not the name/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).toBeNull();
    await waitFor(() =>
      expect(mocks.gateRecord).toHaveBeenCalledWith(
        expect.objectContaining({ door: "operator", result: "bond-words-refused" }),
      ),
    );
    // The old gate words open nothing now: the bond
    // proverb stood as the gate word until his order of
    // 2026-12-14 15:51 CST replaced it with Chukwu's name
    // (the proverb itself stands untouched as the house's
    // spoken assent and in the study record).
    const oldWords = screen.getByLabelText("The name of Chukwu");
    fireEvent.change(oldWords, { target: { value: "Onye kwe, chi ya ekwe" } });
    fireEvent.submit(oldWords.closest("form")!);
    expect(await screen.findByText(/That is not the name/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).toBeNull();
    // The door did not lock: the field stands for another
    // try, and the true word — spoken plainly, no capitals
    // — opens the card. The word is the key, not the
    // typing.
    const again = screen.getByLabelText("The name of Chukwu");
    fireEvent.change(again, { target: { value: "chukwu" } });
    fireEvent.submit(again.closest("form")!);
    expect(await screen.findByLabelText("Email")).toBeInTheDocument();
  });

  it("the gate snapshot panel stands on the card and bars nothing", async () => {
    // The owner's door again (Osiris, seat 0): the snapshot
    // takes its picture for the security log — and his email
    // and password fields stand beside it, usable whether or
    // not a camera answers. The bar it bars nothing against is
    // HIS; every other account's fields wait for the submitted
    // snapshot (gate-snapshot tests).
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(new Error("camera unavailable")) },
    });
    try {
      render(<OperatorGate />);
      await passDoor();
      await speakBond();
      expect(await screen.findByText("Gate snapshot")).toBeInTheDocument();
      expect(screen.getByText(/takes one picture of whoever is signing in/)).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    } finally {
      Reflect.deleteProperty(navigator, "mediaDevices");
    }
  });

  it("offers no badge scan and no ID upload at this door", async () => {
    // Owner order 2026-12-06: the three verification paths are
    // gone. Email and password are the whole door; the snapshot
    // is a record, not a path.
    render(<OperatorGate />);
    await passDoor();

    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    await speakBond();
    expect(screen.queryByRole("button", { name: "Take my picture" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Scan my badge" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Upload my ID" })).toBeNull();
    expect(screen.queryByLabelText("Upload a picture of your ID or badge")).toBeNull();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("mounts the avatar only after the server authorizes a restored session", async () => {
    auth.setInitialSession({ access_token: "session" });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: true,
      operatorName: "Configured operator",
      operatorFullName: "Configured full name",
    });

    render(<OperatorGate />);

    expect(await screen.findByTestId("avatar-stage", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByTestId("avatar-stage")).toHaveAttribute(
      "data-operator-name",
      "Configured operator",
    );
    expect(screen.getByTestId("avatar-stage")).toHaveAttribute(
      "data-operator-full-name",
      "Configured full name",
    );
    expect(mocks.verifySession).toHaveBeenCalledWith({ data: { accessToken: "session" } });
  });

  it("authenticates with password, verifies operator identity, and supports sign-out", async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: { access_token: "session" } },
      error: null,
    });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: true,
      operatorName: null,
      operatorFullName: null,
    });
    render(<OperatorGate />);
    await passDoor();
    await speakBond();
    // The bond spoken, the fields stand (owner order
    // 2026-12-06) — straight to the form.
    const signInButton = await screen.findByRole("button", { name: "Sign in" });

    fireEvent.submit(signInButton.closest("form")!);

    expect(await screen.findByTestId("avatar-stage", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(auth.signInWithPassword).toHaveBeenCalledOnce();
    expect(mocks.verifySession).toHaveBeenCalledWith({ data: { accessToken: "session" } });

    fireEvent.click(screen.getByRole("button", { name: "Test sign out" }));

    // Signing out shuts the door behind him: the rain stands
    // again, and the secure screen waits for the name once more.
    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
    expect(auth.signOut).toHaveBeenCalledOnce();
    await passDoor();
    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
  });

  it("signs out an authenticated but non-operator account and keeps the avatar hidden", async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: { access_token: "session" } },
      error: null,
    });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: false,
      operatorName: null,
      operatorFullName: null,
    });
    render(<OperatorGate />);
    await passDoor();
    await speakBond();
    const form = await screen.findByRole("button", { name: "Sign in" });

    fireEvent.submit(form.closest("form")!);

    expect(
      await screen.findByText("This account is not authorized for operator access."),
    ).toBeInTheDocument();
    await waitFor(() => expect(auth.signOut).toHaveBeenCalledOnce());
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();
  });

  it("does not unlock when the server reports missing allowlist configuration", async () => {
    auth.setInitialSession({ access_token: "session" });
    mocks.verifySession.mockResolvedValue({
      configured: false,
      authorized: false,
      operatorName: null,
      operatorFullName: null,
    });

    render(<OperatorGate />);
    await passDoor();

    expect(
      await screen.findByRole("heading", { name: "Sign-in not configured" }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();
  });

  it("hides first-account setup once an operator has claimed the registry", async () => {
    mocks.bootstrapStatus.mockResolvedValue({ configured: true, claimed: true });

    render(<OperatorGate />);
    await passDoor();

    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Set up first operator account" })).toBeNull();
  });

  it("requires TOTP verification before authorizing the operator session", async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: { access_token: "aal1-session" } },
      error: null,
    });
    mocks.verifySession
      .mockResolvedValueOnce({
        configured: true,
        authorized: false,
        requiresMfa: true,
      })
      .mockResolvedValueOnce({
        configured: true,
        authorized: true,
        operatorName: null,
        operatorFullName: null,
      });

    render(<OperatorGate />);
    await passDoor();
    await speakBond();
    const signInButton = await screen.findByRole("button", { name: "Sign in" });
    fireEvent.submit(signInButton.closest("form")!);

    expect(await screen.findByAltText("Authenticator setup QR code")).toBeInTheDocument();
    expect(auth.mfa.enroll).toHaveBeenCalledOnce();
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Verify" }).closest("form")!);

    expect(await screen.findByTestId("avatar-stage", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(auth.mfa.challengeAndVerify).toHaveBeenCalledWith({
      factorId: "factor",
      code: "123456",
    });
  });

  it("challenges the NEWEST verified factor, never the oldest (the factor law)", async () => {
    // The 2026-12-05 lockout: listFactors answers in creation
    // order, so totp[0] is the oldest enrollment on the account.
    // An account that enrolled more than once holds the keeper's
    // current authenticator secret on the newest factor —
    // challenging the oldest rejects every true code, and the
    // half-session law then resets the door to the rain.
    const olderFactor = {
      id: "factor-old",
      factor_type: "totp",
      status: "verified",
      created_at: "2026-11-20T00:00:00.000Z",
      updated_at: "2026-11-20T00:00:00.000Z",
    };
    const newerFactor = {
      id: "factor-new",
      factor_type: "totp",
      status: "verified",
      created_at: "2026-12-04T00:00:00.000Z",
      updated_at: "2026-12-04T00:00:00.000Z",
    };
    auth.mfa.listFactors.mockResolvedValue({
      data: { all: [olderFactor, newerFactor], totp: [olderFactor, newerFactor] },
      error: null,
    });
    auth.signInWithPassword.mockResolvedValue({
      data: { session: { access_token: "aal1-session" } },
      error: null,
    });
    mocks.verifySession
      .mockResolvedValueOnce({
        configured: true,
        authorized: false,
        requiresMfa: true,
      })
      .mockResolvedValueOnce({
        configured: true,
        authorized: true,
        operatorName: null,
        operatorFullName: null,
      });

    render(<OperatorGate />);
    await passDoor();
    await speakBond();
    const signInButton = await screen.findByRole("button", { name: "Sign in" });
    fireEvent.submit(signInButton.closest("form")!);

    // A verified factor already stands: no new enrollment, no QR.
    expect(await screen.findByLabelText("Verification code")).toBeInTheDocument();
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
    expect(screen.queryByAltText("Authenticator setup QR code")).toBeNull();

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Verify" }).closest("form")!);

    expect(await screen.findByTestId("avatar-stage", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(auth.mfa.challengeAndVerify).toHaveBeenCalledWith({
      factorId: "factor-new",
      code: "123456",
    });
  });

  it("allows first-account setup only while the registry is unclaimed", async () => {
    const password = crypto.randomUUID();
    const email = ["operator", "example.invalid"].join(String.fromCharCode(64));
    auth.signUp.mockResolvedValue({
      data: { session: { access_token: "first-session" } },
      error: null,
    });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: false,
      requiresMfa: true,
    });

    render(<OperatorGate />);
    await passDoor();
    fireEvent.click(await screen.findByRole("button", { name: "Set up first operator account" }));

    expect(screen.getByRole("heading", { name: "Set up operator account" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
    fireEvent.submit(
      screen.getByRole("button", { name: "Create operator account" }).closest("form")!,
    );

    expect(await screen.findByAltText("Authenticator setup QR code")).toBeInTheDocument();
    expect(auth.signUp).toHaveBeenCalledWith({ email, password });
  });

  it("a saved login on this device passes the name door on return", async () => {
    // The device record stands from a previous visit: the
    // secure screen opens without the box ever being touched.
    localStorage.setItem(
      "augi.saved-login.v1",
      JSON.stringify({
        seat: 0,
        godName: "Ma'at",
        personName: "Domenick Arlon Hall",
        savedAt: "2026-11-28T05:30:00.000Z",
        device: { userAgent: "Test Browser", platform: "TestOS", language: "en-US" },
      }),
    );
    render(<OperatorGate />);
    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    expect(screen.queryByTestId("login-wall")).toBeNull();
    // And the screen says the device is remembered, with the
    // way to forget it standing right there.
    expect(screen.getByText(/Your login is saved on this device/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Forget this device" })).toBeInTheDocument();
  });

  it("saves the login on this device, and signing out forgets the device", async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: { access_token: "session" } },
      error: null,
    });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: true,
      operatorName: null,
      operatorFullName: null,
    });
    render(<OperatorGate />);
    await passDoor();

    fireEvent.click(await screen.findByRole("button", { name: "Save my login on this device" }));
    await speakBond();
    const saved = readSavedLogin(localStorage);
    expect(saved?.seat).toBe(0);
    expect(saved?.godName).toBe("Ma'at");
    expect(saved?.personName).toBe("Domenick Arlon Hall");
    expect(saved?.device.userAgent.length).toBeGreaterThan(0);
    expect(await screen.findByRole("button", { name: "Forget this device" })).toBeInTheDocument();

    const signInButton = await screen.findByRole("button", { name: "Sign in" });
    fireEvent.submit(signInButton.closest("form")!);
    expect(await screen.findByTestId("avatar-stage", {}, { timeout: 3000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Test sign out" }));
    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
    expect(readSavedLogin(localStorage)).toBeNull();
  });

  it("records a wrong name on the server — the record carries the name that was tried", async () => {
    render(<OperatorGate />);
    const wall = await screen.findByTestId("login-wall");
    fireEvent.click(wall);
    const input = await screen.findByLabelText("The name of your god");
    fireEvent.change(input, { target: { value: "Montu" } });
    fireEvent.submit(input.closest("form")!);

    // Montu's own name is no key (he guards the gate; no seat
    // carries him), so it counts like any wrong name: the
    // attempt is written server-side with the name tried, and
    // the door's answer is Osiris's correction — the box
    // stands open, the wall stands, nothing is locked.
    await waitFor(() => expect(mocks.doorAttempt).toHaveBeenCalledOnce());
    expect(mocks.doorAttempt).toHaveBeenCalledWith({ data: { nameTried: "Montu" } });
    expect(await screen.findByText(/That opens nothing here\./)).toBeInTheDocument();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
  });

  it("the third wrong name raises Montu's warning — and the door still stands", async () => {
    mocks.doorAttempt.mockResolvedValue({
      available: true,
      recorded: true,
      opened: false,
      strikes: 3,
    });
    render(<OperatorGate />);
    const wall = await screen.findByTestId("login-wall");
    fireEvent.click(wall);
    const input = await screen.findByLabelText("The name of your god");
    fireEvent.change(input, { target: { value: "Zeus" } });
    fireEvent.submit(input.closest("form")!);

    // Montu speaks: the warning names the count and the
    // record. No face stands in the bubble (his figures
    // stood down from the gate's presentation, 2026-12-14).
    // And there is NO lockout — no cube, the wall stands,
    // the box stands.
    expect(await screen.findByText(/The gate speaks/)).toBeInTheDocument();
    expect(screen.getByTestId("gate-speech")).toHaveTextContent("3 wrong names from this address");
    expect(screen.queryByTestId("gate-montu")).toBeNull();
    expect(screen.queryByTestId("cube-strike")).toBeNull();
    expect(screen.getByTestId("login-wall")).toBeInTheDocument();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
  });

  it("the fifth wrong name stands under Montu's notice — the security team, and still no lock", async () => {
    mocks.doorAttempt.mockResolvedValue({
      available: true,
      recorded: true,
      opened: false,
      strikes: 5,
    });
    render(<OperatorGate />);
    const wall = await screen.findByTestId("login-wall");
    fireEvent.click(wall);
    const input = await screen.findByLabelText("The name of your god");
    fireEvent.change(input, { target: { value: "Zeus" } });
    fireEvent.submit(input.closest("form")!);

    expect(await screen.findByText(/sent to the security team/)).toBeInTheDocument();
    expect(screen.getByTestId("gate-speech")).toHaveTextContent(
      "to check whether it is valid to log into this construct",
    );
    expect(screen.queryByTestId("cube-strike")).toBeNull();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
  });

  it("a flagged address meets Montu's standing line on arrival — and a saved login still passes", async () => {
    // Five wrong names already on this address's record (and
    // a legacy restriction flag riding the status, to prove
    // the door ignores it — the gate watch enforces nothing).
    mocks.doorStatus.mockResolvedValue({ available: true, strikes: 5, restricted: true });
    localStorage.setItem(
      "augi.saved-login.v1",
      JSON.stringify({
        seat: 0,
        godName: "Ma'at",
        personName: "Domenick Arlon Hall",
        savedAt: "2026-11-28T05:30:00.000Z",
        device: { userAgent: "Test Browser", platform: "TestOS", language: "en-US" },
      }),
    );
    render(<OperatorGate />);

    // No cube, no black page: the saved login passes the name
    // door exactly as it always has — the count never locks
    // the keeper out of his own house.
    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    expect(screen.queryByTestId("cube-strike")).toBeNull();
  });

  it("a warned address with no saved login meets the warning, not a lockout", async () => {
    mocks.doorStatus.mockResolvedValue({ available: true, strikes: 3, restricted: false });
    render(<OperatorGate />);

    expect(await screen.findByText(/The gate speaks/)).toBeInTheDocument();
    expect(screen.getByTestId("login-wall")).toBeInTheDocument();
    expect(screen.queryByTestId("cube-strike")).toBeNull();
    // The box still opens for them — the door never closes.
    fireEvent.click(screen.getByTestId("login-wall"));
    expect(await screen.findByLabelText("The name of your god")).toBeInTheDocument();
  });

  it("a failed sign-in shuts the door — back to the rain, nothing presented", async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { message: "Invalid login credentials" },
    });
    render(<OperatorGate />);
    await passDoor();
    await speakBond();
    const signInButton = await screen.findByRole("button", { name: "Sign in" });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "operator@example.invalid" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong-password" },
    });
    fireEvent.submit(signInButton.closest("form")!);

    // No persistent form for an unverified session: the rain
    // stands, the fields and buttons are gone, and the way
    // back is the door itself.
    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    expect(screen.queryByLabelText("Email")).toBeNull();
    expect(auth.signInWithPassword).toHaveBeenCalledOnce();
  });

  it("a rejected verification code shuts the door the same way", async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: { access_token: "aal1-session" } },
      error: null,
    });
    auth.mfa.challengeAndVerify.mockResolvedValue({
      data: { access_token: null },
      error: { message: "Invalid TOTP code" },
    });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: false,
      requiresMfa: true,
      operatorName: null,
      operatorFullName: null,
    });
    render(<OperatorGate />);
    await passDoor();
    await speakBond();
    const signInButton = await screen.findByRole("button", { name: "Sign in" });
    fireEvent.submit(signInButton.closest("form")!);

    expect(await screen.findByAltText("Authenticator setup QR code")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "000000" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Verify" }).closest("form")!);

    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Verify" })).toBeNull();
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();
    // THE HALF-SESSION LAW, rule 2: the rejected code ENDS the
    // half-session — it is signed out, not left in the browser
    // store to resurrect onto the code screen next visit.
    expect(auth.signOut).toHaveBeenCalled();
  });

  it("a cold load never resurrects an MFA-pending half-session onto the code screen", async () => {
    // The 2026-12-04 loop, pinned: a stored session that passed
    // the password but never the code is stale state. On a cold
    // load it is signed out and the door stands — the code
    // screen is reached only through a fresh sign-in.
    auth.setInitialSession({ access_token: "stale-half-session" });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: false,
      requiresMfa: true,
      operatorName: null,
      operatorFullName: null,
    });
    render(<OperatorGate />);

    await waitFor(() => expect(auth.signOut).toHaveBeenCalled());
    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Two-step verification" })).toBeNull();
    expect(auth.mfa.listFactors).not.toHaveBeenCalled();
    expect(screen.queryByTestId("avatar-stage")).not.toBeInTheDocument();
  });

  it("a saved login's door pass still lets a restored session reach the code screen", async () => {
    // The exception to rule 1: the device record is the
    // Captain's standing pass — a session restored behind it
    // may continue to its code step, as a returning session
    // always could.
    localStorage.setItem(
      "augi.saved-login.v1",
      JSON.stringify({
        seat: 0,
        godName: "Ma'at",
        personName: "Domenick Arlon Hall",
        savedAt: "2026-11-28T05:30:00.000Z",
        device: { userAgent: "Test Browser", platform: "TestOS", language: "en-US" },
      }),
    );
    auth.setInitialSession({ access_token: "restored-half-session" });
    mocks.verifySession.mockResolvedValue({
      configured: true,
      authorized: false,
      requiresMfa: true,
      operatorName: null,
      operatorFullName: null,
    });
    render(<OperatorGate />);

    expect(await screen.findByAltText("Authenticator setup QR code")).toBeInTheDocument();
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});
