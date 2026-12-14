import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OperatorGate } from "@/avatar/OperatorGate";
import { readSavedLogin } from "@/avatar/savedLogin";

/**
 * THE FRONT DOOR (owner order 2026-11-27 ~23:18 CST; the
 * entry name settled by his orders of 2026-12-14 ~17:11
 * CST): before anything else, the landing is the bare
 * Matrix Wall — a click opens a plain box, and the name
 * typed there is the key. This helper walks a test through
 * the operator door: click the rain, type "Chukwu" — the
 * creator's name, the gate's entry name since his word of
 * 2026-12-14 — and the secure screen opens.
 */
async function passDoor(name = "Chukwu") {
  fireEvent.click(await screen.findByTestId("login-wall"));
  const input = await screen.findByLabelText("The name of your god");
  fireEvent.change(input, { target: { value: name } });
  fireEvent.submit(input.closest("form")!);
}

/**
 * THE CARD STANDS WHOLE (owner orders 2026-12-14 ~17:11
 * CST): there is no word step on the card anymore — typed
 * or spoken. The typed creator's name at the landing opens
 * the card, and the fields stand (for the owner's door,
 * from the start, under the owner override). Tests that
 * walk to the form simply wait for the fields to stand.
 */
async function awaitFields() {
  await screen.findByLabelText("Email");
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
      // owner order 2026-12-07) under HIS EMBLEM — and NO
      // TEXT stands written at the gate, and the gate
      // speaks nothing either (owner orders 2026-12-14,
      // closing ~17:11 CST: "Don't show any text. If
      // somebody doesn't know what to type in, that's
      // their fault."): the greeting bubble that carried
      // the gate's word is off the face, and the brief
      // voice step that replaced it is retired with the
      // lockout it caused. The rain, its tap surface, and
      // the emblem render — no bubble, no person figure,
      // no medallion, and nothing of the secure screen.
      expect(html).toContain("login-wall");
      expect(html).toContain("sandbox-rain");
      expect(html).not.toContain("gate-amadioha");
      expect(html).not.toContain("gate-osiris");
      expect(html).not.toContain("gate-speech");
      expect(html).not.toContain("The assistant watches this gate, under the name of Chukwu");
      expect(html).not.toContain("enter the name of your deity");
      expect(html).not.toContain("Operator sign-in");
      expect(html).not.toContain("Checking operator session");
      expect(html).not.toContain("The gate speaks");
    } finally {
      Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
    }
  });

  it("the landing is the bare gate — a wrong name opens nothing, and no text answers it (owner orders 2026-12-14 ~17:11 CST)", async () => {
    const { container } = render(<OperatorGate />);

    const wall = await screen.findByTestId("login-wall");
    // The woven cover stands on the front rain under his
    // emblem — no bubble, no person figure at the door, and
    // no medallion (the Amadioha medallion was removed by
    // his order of 2026-12-14 15:51 CST; the bubble the same
    // day). NO TEXT stands on the gate face and the gate
    // speaks nothing: no greeting, no instruction, no hint.
    expect(container.querySelector("[data-weave='true']")).not.toBeNull();
    expect(screen.queryByTestId("gate-osiris")).toBeNull();
    expect(screen.queryByTestId("gate-amadioha")).toBeNull();
    expect(screen.queryByTestId("gate-speech")).toBeNull();
    expect(screen.queryByRole("heading")).toBeNull();

    fireEvent.click(wall);
    const input = await screen.findByLabelText("The name of your god");
    // The plain box itself carries no text either: no
    // placeholder stands in it.
    expect(input).not.toHaveAttribute("placeholder");
    fireEvent.change(input, { target: { value: "Zeus" } });
    fireEvent.submit(input.closest("form")!);

    // Nothing opened — and nothing stands written to answer
    // it: the attempt is written into the gate record with
    // the name tried, the box stays open for another try,
    // and the door never locks.
    await waitFor(() =>
      expect(mocks.doorAttempt).toHaveBeenCalledWith({ data: { nameTried: "Zeus" } }),
    );
    expect(screen.queryByText(/That opens nothing here\./)).toBeNull();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("the creator's name typed at the door opens the secure screen; the medallion front is retired", async () => {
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
    await awaitFields();
    // This test walks the owner's own door — passDoor types
    // the creator's name, seat 0. No word step stands on
    // the card (owner orders 2026-12-14 ~17:11 CST); under
    // the owner override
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

  it("no word step stands on the card — the snapshot and the fields stand whole (owner orders 2026-12-14 ~17:11 CST)", async () => {
    // The defect this pins shut: a word step stood on the
    // card (typed, then spoken) while the landing's typed
    // door wanted a different name, and the owner's own
    // typing of the creator's name was counted wrong three
    // times. Now the typed name at the landing IS the whole
    // gate word: the card carries NO bond emblem, NO typed
    // bond field, NO voice step — the snapshot and the
    // credential fields stand directly.
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(new Error("camera unavailable")) },
    });
    try {
      render(<OperatorGate />);
      await passDoor();

      expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
      expect(screen.queryByTestId("gate-bond-emblem")).toBeNull();
      expect(screen.queryByLabelText("The name of Chukwu")).toBeNull();
      // The owner's fields stand from the start (owner
      // override, 2026-12-06 ~16:05 CST), beside the
      // snapshot panel — nothing stands in front of them.
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByLabelText("Password")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
      expect(screen.getByText("Gate snapshot")).toBeInTheDocument();
      // The gate check of the old arrangement is gone from
      // this door: no run button, no badge scan, no ID upload.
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

  it("the retired entry name opens nothing typed at the door — the creator's name is the key (owner orders 2026-12-14 ~17:11 CST)", async () => {
    // "Ma'at" was the entry name from 2026-12-09 to
    // 2026-12-14. Typed at the door now, it opens nothing
    // and is written into the record like any wrong name —
    // while a device record saved under it still passes
    // (the saved-login tests below). The name that opens
    // the door is the creator's: Chukwu, forgiving of case
    // and spacing, as every key at this door is judged.
    render(<OperatorGate />);
    fireEvent.click(await screen.findByTestId("login-wall"));
    const input = await screen.findByLabelText("The name of your god");
    fireEvent.change(input, { target: { value: "Ma'at" } });
    fireEvent.submit(input.closest("form")!);
    await waitFor(() =>
      expect(mocks.doorAttempt).toHaveBeenCalledWith({ data: { nameTried: "Ma'at" } }),
    );
    expect(screen.queryByRole("heading", { name: "Operator sign-in" })).toBeNull();

    fireEvent.change(input, { target: { value: "  chukwu " } });
    fireEvent.submit(input.closest("form")!);
    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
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
      await awaitFields();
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
    await awaitFields();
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
    await awaitFields();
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
    await awaitFields();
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
    await awaitFields();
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
    await awaitFields();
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
    await awaitFields();
    const saved = readSavedLogin(localStorage);
    expect(saved?.seat).toBe(0);
    // The record saves under the CURRENT entry name — the
    // name that opened the door (owner order 2026-12-14).
    expect(saved?.godName).toBe("Chukwu");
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

    // Montu's own name is no key (no seat carries him, and
    // he holds no post at this gate), so it counts like any
    // wrong name: the
    // attempt is written server-side with the name tried.
    // No text answers it at the gate (owner order
    // 2026-12-14 16:11 CST — the text is off the gate face;
    // the record is the answer): the box stands open, the
    // wall stands, nothing is locked.
    await waitFor(() => expect(mocks.doorAttempt).toHaveBeenCalledOnce());
    expect(mocks.doorAttempt).toHaveBeenCalledWith({ data: { nameTried: "Montu" } });
    expect(screen.queryByText(/That opens nothing here\./)).toBeNull();
    expect(screen.queryByTestId("gate-speech")).toBeNull();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
  });

  it("wrong names at any count raise NO written warning at the gate — the record is the consequence, and the door still stands (owner orders 2026-12-14 ~17:11 CST)", async () => {
    // The ladder is REMOVED, not merely hidden: no warning
    // or notice line exists to stand at the landing at any
    // strike count, and no one's watch drives the door. The
    // server still counts and records every attempt — and
    // there is NO lockout: no cube, the wall stands, the
    // box stands.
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

    await waitFor(() => expect(mocks.doorAttempt).toHaveBeenCalledOnce());
    expect(screen.queryByText(/The gate speaks/)).toBeNull();
    expect(screen.queryByText(/wrong names from this address/)).toBeNull();
    expect(screen.queryByTestId("gate-speech")).toBeNull();
    expect(screen.queryByTestId("gate-montu")).toBeNull();
    expect(screen.queryByTestId("cube-strike")).toBeNull();
    expect(screen.getByTestId("login-wall")).toBeInTheDocument();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();

    // The fifth strike changes nothing on the face either.
    mocks.doorAttempt.mockResolvedValue({
      available: true,
      recorded: true,
      opened: false,
      strikes: 5,
    });
    fireEvent.change(input, { target: { value: "Zeus" } });
    fireEvent.submit(input.closest("form")!);
    await waitFor(() => expect(mocks.doorAttempt).toHaveBeenCalledTimes(2));
    expect(screen.queryByText(/sent to the security team/)).toBeNull();
    expect(screen.queryByTestId("cube-strike")).toBeNull();
    expect(screen.getByLabelText("The name of your god")).toBeInTheDocument();
  });

  it("a flagged address meets NO standing line on arrival — and a saved login still passes", async () => {
    // Five wrong names already on this address's record (and
    // a legacy restriction flag riding the status): the gate
    // watch enforces nothing and presents nothing — the
    // landing asks for no standing on arrival at all.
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

    // No cube, no black page, no warning text: the saved
    // login passes the name door exactly as it always has —
    // the count never locks the keeper out of his own house.
    expect(await screen.findByRole("heading", { name: "Operator sign-in" })).toBeInTheDocument();
    expect(screen.queryByTestId("cube-strike")).toBeNull();
    expect(screen.queryByText(/The gate speaks/)).toBeNull();
  });

  it("a warned address with no saved login meets the bare gate, not a lockout", async () => {
    mocks.doorStatus.mockResolvedValue({ available: true, strikes: 3, restricted: false });
    render(<OperatorGate />);

    expect(await screen.findByTestId("login-wall")).toBeInTheDocument();
    expect(screen.queryByText(/The gate speaks/)).toBeNull();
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
    await awaitFields();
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
    await awaitFields();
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
