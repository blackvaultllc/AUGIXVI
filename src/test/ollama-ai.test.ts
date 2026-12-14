import { afterEach, describe, expect, it, vi } from "vitest";
import { AvatarBridge } from "@/avatar/AvatarBridge";
import { attachOllamaAI, getOllamaRetryDelay } from "@/avatar/ollamaAI";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Ollama AI speech notifications", () => {
  it("reports every spoken reply to the interface", () => {
    const onSpeak = vi.fn();
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const ai = attachOllamaAI(new AvatarBridge(), { onSpeak });

    ai.speak("I am ready.");

    expect(onSpeak).toHaveBeenCalledWith("I am ready.", undefined);
    ai.dispose();
  });

  it("names the god when a line is spoken AS a god — and only then (the speaker law, 2026-12-09)", () => {
    const onSpeak = vi.fn();
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const ai = attachOllamaAI(new AvatarBridge(), { onSpeak });

    // A god's own line carries his name to the caption, so the
    // stage never stands it under Ma'at's name.
    ai.speak("I am awake, Zero.", "osiris");
    expect(onSpeak).toHaveBeenCalledWith("I am awake, Zero.", "osiris");

    // Her reply channel carries no god — the seat's lines stand
    // in her bubble unnamed, as they always have.
    onSpeak.mockClear();
    ai.speak("I am ready.");
    expect(onSpeak).toHaveBeenCalledWith("I am ready.", undefined);
    ai.dispose();
  });

  it("stops speech and returns to listening when user speech starts", () => {
    const bridge = new AvatarBridge();
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const ai = attachOllamaAI(bridge, { voice });

    ai.speak("I am still speaking.");
    voice.stop.mockClear();
    bridge.setSpeechLevel(0.7);
    bridge.emitUserSpeechStart();

    expect(voice.stop).toHaveBeenCalledOnce();
    expect(bridge.state).toBe("LISTENING");
    expect(bridge.speechLevel).toBe(0);
    ai.dispose();
  });

  it("aborts an in-flight Ollama request when user speech starts", async () => {
    let requestSignal: AbortSignal | undefined;
    const fetchMock = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          requestSignal = init.signal ?? undefined;
          requestSignal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const bridge = new AvatarBridge();
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const ai = attachOllamaAI(bridge, { voice });
    const response = ai.handleText("Hold on");

    bridge.emitUserSpeechStart();

    await expect(response).resolves.toBe("");
    expect(requestSignal?.aborted).toBe(true);
    expect(voice.speak).not.toHaveBeenCalled();
    expect(bridge.state).toBe("LISTENING");
    ai.dispose();
  });

  it("uses the default Ollama settings and generic operator-only instructions", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ message: { content: "At your service." } }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice: { speak: vi.fn(), stop: vi.fn() },
    });

    await ai.handleText("Hello");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:11434/api/chat",
      expect.objectContaining({ method: "POST" }),
    );
    const request = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string) as {
      model: string;
      messages: { role: string; content: string }[];
    };
    expect(request.model).toBe("sentinel:latest");
    // THE SEAT (restored 2026-12-09 ~21:15 CST): the base prompt
    // names Osiris as the seat's speaker again — the seat is his
    // by default, as it was before Ma'at's tenure.
    expect(request.messages[0]?.content).toContain("You are the intelligence of Augie");
    expect(request.messages[0]?.content).toContain("King Zero at his seat, by default");
    expect(request.messages[0]?.content).toContain("Domenick Arlon Hall");
    expect(request.messages[0]?.content).toContain("Yes, operator.");
    expect(request.messages[0]?.content).toContain("at most 2 short sentences");
    ai.dispose();
  });

  it("uses only the authenticated operator configuration for identity", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ message: { content: "At your service." } }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const ai = attachOllamaAI(new AvatarBridge(), {
      operatorName: "Configured operator",
      operatorFullName: "Configured full name",
      voice: { speak: vi.fn(), stop: vi.fn() },
    });

    await ai.handleText("Who created you?");

    const request = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string) as {
      messages: { role: string; content: string }[];
    };
    expect(request.messages[0]?.content).toContain("Yes, Configured operator.");
    expect(request.messages[0]?.content).toContain("Configured full name");
    ai.dispose();
  });

  it("carries the speaker directive per message — the addressee rides the prompt (routing law)", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ message: { content: "I hear you, Captain." } }), {
          status: 200,
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    // The room's addressee state, as the stage holds it: consulted
    // fresh on every ask, so a switch mid-conversation is honored
    // by the very next reply.
    let directive: string | null = "You are speaking as Anubis";
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice: { speak: vi.fn(), stop: vi.fn() },
      getSpeakerDirective: () => directive,
    });

    await ai.handleText("Anubis, can you hear me?");
    const first = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string) as {
      messages: { role: string; content: string }[];
    };
    expect(first.messages[0]?.content).toContain("You are speaking as Anubis");
    // The directive rides LAST in the system content — the freshest
    // instruction names the face this reply speaks as.
    expect(first.messages[0]?.content.trimEnd().endsWith("You are speaking as Anubis")).toBe(
      true,
    );

    directive = "You are speaking as Osiris";
    await ai.handleText("Osiris, report");
    const second = JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string) as {
      messages: { role: string; content: string }[];
    };
    expect(second.messages[0]?.content).toContain("You are speaking as Osiris");
    expect(second.messages[0]?.content).not.toContain("You are speaking as Anubis");
    ai.dispose();
  });

  it("carries the core recall block per message — before the directive, which stays last", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ message: { content: "Khadija, Captain." } }), {
          status: 200,
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    // The stage's recall state, as sendCommand fills it: consulted
    // fresh on every ask, so this question's recall is this
    // question's — and a question with nothing recalled carries
    // no block at all.
    let recall: string | null =
      "[WHAT YOU REMEMBER — recalled from your core memory for this question.]\n- (fact · family · 2026-12-07) daughter's name is Khadija";
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice: { speak: vi.fn(), stop: vi.fn() },
      getCoreRecall: () => recall,
      getSpeakerDirective: () => "You are speaking as Anubis",
    });

    await ai.handleText("What is my daughter's name?");
    const first = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string) as {
      messages: { role: string; content: string }[];
    };
    expect(first.messages[0]?.content).toContain("daughter's name is Khadija");
    expect(first.messages[0]?.content.trimEnd().endsWith("You are speaking as Anubis")).toBe(
      true,
    );

    recall = null;
    await ai.handleText("What is the weather like?");
    const second = JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string) as {
      messages: { role: string; content: string }[];
    };
    expect(second.messages[0]?.content).not.toContain("WHAT YOU REMEMBER");
    ai.dispose();
  });

  it("uses the offline reply when Ollama cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onOfflineChange = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), { voice, onOfflineChange });

    await expect(ai.handleText("Hello")).resolves.toContain("I am offline.");
    expect(voice.speak).toHaveBeenCalledWith(
      expect.stringContaining("I am offline."),
      expect.any(Function),
    );
    expect(ai.isOffline()).toBe(true);
    expect(onOfflineChange).toHaveBeenLastCalledWith(true);
    ai.dispose();
  });

  it("does not invent an offline answer when no saved knowledge matches", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    class MockUtterance {
      rate = 1;
      pitch = 1;
      constructor(readonly text: string) {}
    }
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("speechSynthesis", { speak: vi.fn(), cancel: vi.fn() });
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onSpeak = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), { voice, onSpeak });

    await ai.handleText("First request");
    const offlineReply = await ai.handleText("Second request");

    // ANTI-LOOP FIX: the second unknown offline reply is suppressed — he does
    // not repeat himself; he waits for the next real message.
    expect(offlineReply).toBe("");
    expect(voice.speak).toHaveBeenCalledTimes(1);
    expect(onSpeak).toHaveBeenCalledTimes(1);
    expect(onSpeak).not.toHaveBeenCalledWith(
      expect.stringContaining("do not have that in saved memory"),
    );
    ai.dispose();
  });

  it("uses saved local knowledge while offline and labels its source", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onResponseSource = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onResponseSource,
      findOfflineAnswer: () => ({ answer: "Use the saved checklist.", source: "saved memory" }),
    });

    await ai.handleText("First request");
    await expect(ai.handleText("checklist")).resolves.toBe("Use the saved checklist.");
    expect(onResponseSource).toHaveBeenLastCalledWith("saved memory");
    expect(voice.speak).toHaveBeenLastCalledWith("Use the saved checklist.", expect.any(Function));
    ai.dispose();
  });

  it("suppresses speech until explicitly unmuted", () => {
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onSpeak = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), { voice, onSpeak });

    ai.setMuted(true);
    ai.speak("This should remain silent.");
    expect(voice.speak).not.toHaveBeenCalled();
    expect(onSpeak).toHaveBeenCalledWith("This should remain silent.", undefined);

    ai.setMuted(false);
    ai.speak("Yes, operator.");
    expect(voice.speak).toHaveBeenCalledWith("Yes, operator.", expect.any(Function));
    ai.dispose();
  });

  it("recovers through Retry and uses capped exponential backoff", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce(new Response("", { status: 200 })),
    );
    const onOfflineChange = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice: { speak: vi.fn(), stop: vi.fn() },
      onOfflineChange,
    });

    await ai.handleText("Hello");
    await expect(ai.retry()).resolves.toBe(true);

    expect(ai.isOffline()).toBe(false);
    expect(onOfflineChange.mock.calls).toEqual([[true], [false]]);
    expect([0, 1, 2, 3, 4, 5, 6].map(getOllamaRetryDelay)).toEqual([
      1000, 2000, 4000, 8000, 16000, 30000, 30000,
    ]);
    ai.dispose();
  });

  it("clears OFFLINE on the server's word when the direct address is unreachable", async () => {
    // The phone-on-the-public-internet case: the direct probe can never
    // answer, but the server pipe reports a live brain — the badge must
    // follow the server (owner order 2026-12-06).
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unreachable from here")));
    const serverProbe = vi.fn(async () => true);
    const onOfflineChange = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice: { speak: vi.fn(), stop: vi.fn() },
      onOfflineChange,
      serverProbe,
    });

    await ai.handleText("Hello");
    expect(ai.isOffline()).toBe(true);

    await expect(ai.retry()).resolves.toBe(true);
    expect(serverProbe).toHaveBeenCalled();
    expect(ai.isOffline()).toBe(false);
    expect(onOfflineChange.mock.calls).toEqual([[true], [false]]);
    ai.dispose();
  });

  it("stays OFFLINE when the server also reports no live brain", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unreachable from here")));
    const serverProbe = vi.fn(async () => false);
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice: { speak: vi.fn(), stop: vi.fn() },
      serverProbe,
    });

    await ai.handleText("Hello");
    expect(ai.isOffline()).toBe(true);

    await expect(ai.retry()).resolves.toBe(false);
    expect(serverProbe).toHaveBeenCalled();
    expect(ai.isOffline()).toBe(true);
    ai.dispose();
  });

  it("never repeats the same offline response twice in a row (rapid-fire loop fix)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onSpeak = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), { voice, onSpeak });

    for (let i = 0; i < 6; i += 1) {
      await ai.handleText(`Message ${i}`);
    }

    // The first notice speaks once; the identical notice never repeats.
    const offlineCalls = onSpeak.mock.calls.filter(([t]) => String(t).startsWith("I am offline"));
    expect(offlineCalls.length).toBeLessThanOrEqual(2); // notice + one unknown max
    expect(ai.isOffline()).toBe(true);
    ai.dispose();
  });
});

describe("fallback provider naming + the on-phone leg", () => {
  it("names the cloud provider that answered — never a generic label", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("brain unreachable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onResponseSource = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onResponseSource,
      cloudFallback: async () => ({ answer: "cloud answer", provider: "Groq" }),
    });

    await expect(ai.handleText("Hello")).resolves.toBe("cloud answer");
    expect(onResponseSource).toHaveBeenLastCalledWith("Groq");
    ai.dispose();
  });

  it("in the latched offline state, the on-phone brain answers and is named", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("brain unreachable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onResponseSource = vi.fn();
    const onPhoneFallback = vi.fn(async () => ({
      answer: "phone answer",
      provider: "On-phone brain (small)",
    }));
    const ai = attachOllamaAI(new AvatarBridge(), { voice, onResponseSource, onPhoneFallback });

    // First message latches offline (nothing else can answer yet).
    await ai.handleText("First request");
    expect(ai.isOffline()).toBe(true);

    // Second message: saved memory has nothing, so the on-phone leg —
    // which the latched path would otherwise never reach — answers.
    await expect(ai.handleText("Second request")).resolves.toBe("phone answer");
    expect(onPhoneFallback).toHaveBeenCalledWith("Second request");
    expect(onResponseSource).toHaveBeenLastCalledWith("On-phone brain (small)");
    ai.dispose();
  });

  it("when the on-phone leg also has nothing, offline behavior is unchanged", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("brain unreachable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onPhoneFallback: async () => null,
    });

    await ai.handleText("First request");
    await expect(ai.handleText("Second request")).resolves.toBe("");
    expect(ai.isOffline()).toBe(true);
    ai.dispose();
  });
});

describe("keys first, the home core last (owner field report 2026-12-09 ~20:13 CST)", () => {
  it("asks the pipe before the direct brain address — the direct fetch never fires when a key answers", async () => {
    // On augi.space the direct address is a dead door (the page
    // host's :11434). The old order fetched it first under the 90s
    // chat budget, so her reply waited on a dead address while the
    // keys stood ready. Now the pipe answers and the direct fetch
    // is never made.
    const fetchMock = vi.fn().mockRejectedValue(new Error("brain unreachable"));
    vi.stubGlobal("fetch", fetchMock);
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onResponseSource = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onResponseSource,
      cloudFallback: async () => ({ answer: "key answer", provider: "OpenRouter" }),
    });

    await expect(ai.handleText("Hello")).resolves.toBe("key answer");
    expect(onResponseSource).toHaveBeenLastCalledWith("OpenRouter");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(ai.isOffline()).toBe(false);
    ai.dispose();
  });

  it("when the whole pipe has nothing, the direct home core answers — Ollama last", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: { content: "home core answer" } }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onResponseSource = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onResponseSource,
      cloudFallback: async () => null,
    });

    await expect(ai.handleText("Hello")).resolves.toBe("home core answer");
    expect(onResponseSource).toHaveBeenLastCalledWith("live brain");
    expect(fetchMock).toHaveBeenCalledOnce();
    ai.dispose();
  });

  it("a pipe that throws does not swallow the reply — the direct leg still answers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: { content: "home core answer" } }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      cloudFallback: async () => {
        throw new Error("pipe unreachable");
      },
    });

    await expect(ai.handleText("Hello")).resolves.toBe("home core answer");
    ai.dispose();
  });

  it("latched offline, the pipe is re-asked — its answer speaks and lifts the latch (the dead-Parrot case)", async () => {
    // The Parrot is OFF: the direct address is dead and the pipe
    // has nothing yet, so the first message latches offline. The
    // keys then answer — the second message must reach them
    // through the latch, not sit behind it.
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("brain unreachable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onResponseSource = vi.fn();
    let pipeAnswer: { answer: string; provider: string } | null = null;
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onResponseSource,
      cloudFallback: async () => pipeAnswer,
    });

    await ai.handleText("First request");
    expect(ai.isOffline()).toBe(true);

    pipeAnswer = { answer: "key answer", provider: "Mistral" };
    await expect(ai.handleText("Second request")).resolves.toBe("key answer");
    expect(onResponseSource).toHaveBeenLastCalledWith("Mistral");
    expect(ai.isOffline()).toBe(false);
    ai.dispose();
  });

  it("dead pipe and dead direct address together: the offline behavior is unchanged", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("brain unreachable")));
    const voice = { speak: vi.fn(), stop: vi.fn() };
    const onSpeak = vi.fn();
    const ai = attachOllamaAI(new AvatarBridge(), {
      voice,
      onSpeak,
      cloudFallback: async () => null,
    });

    await expect(ai.handleText("Hello")).resolves.toContain("I am offline.");
    expect(ai.isOffline()).toBe(true);
    ai.dispose();
  });
});
