/**
 * SPECIAL COMMANDS WINDOW — the Captain's cheat sheet (owner
 * order 2026-11-28 ~14:49 CST): one area holding the boot block
 * he asked to keep ("when I start the computer having
 * everything work up — the bash code — put that in there as
 * well, so whenever I get the offline version logged in I'll
 * pull that up and put it in the terminal") and the Linux +
 * Windows command sheets he learns from.
 *
 * All content is data in specialCommands.ts; this window only
 * renders it. Every command carries a Copy button (the
 * RemoteCodesWindow pattern) so he can lift a command straight
 * off the phone screen into a terminal. Gold on black, plain
 * words, phone-first.
 */
import { useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  BOOT_BLOCK,
  BOOT_NOTE,
  BOOT_PLAIN,
  LINUX_GROUPS,
  WINDOWS_GROUPS,
  type CommandGroup,
} from "./specialCommands";

function CommandRows({
  group,
  copied,
  copy,
}: {
  group: CommandGroup;
  copied: string | null;
  copy: (text: string, key: string) => void;
}) {
  return (
    <div className="special-commands__group">
      <h4>{group.title}</h4>
      <ul className="special-commands__rows">
        {group.entries.map((entry) => {
          const key = `${group.title}:${entry.command}`;
          return (
            <li key={key} className="special-commands__row">
              <span className="special-commands__main">
                <code className="special-commands__cmd">{entry.command}</code>
                {entry.shell && (
                  <span className="special-commands__shell">{entry.shell}</span>
                )}
                <span className="special-commands__plain">{entry.plain}</span>
              </span>
              <button
                type="button"
                className="window-btn special-commands__copy"
                onClick={() => copy(entry.command, key)}
                aria-label={`Copy ${entry.command}`}
              >
                {copied === key ? "Copied" : "Copy"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function SpecialCommandsWindow({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <FloatingWindow fitContentHeight
      id="special-commands"
      title="Special Commands"
      onClose={onClose}
      initialWidth={640}
      initialHeight={700}
    >
      <div className="special-commands">
        <section aria-labelledby="special-commands-boot">
          <h3 id="special-commands-boot">Start AUGI full screen at boot</h3>
          <p>{BOOT_PLAIN}</p>
          <pre className="special-commands__boot" aria-label="Boot block">
            {BOOT_BLOCK}
          </pre>
          <button
            type="button"
            className="window-btn"
            onClick={() => copy(BOOT_BLOCK, "boot")}
            aria-label="Copy the boot block"
          >
            {copied === "boot" ? "Copied" : "Copy the boot block"}
          </button>
          <p className="special-commands__note">{BOOT_NOTE}</p>
        </section>

        <section aria-labelledby="special-commands-linux">
          <h3 id="special-commands-linux">Linux commands</h3>
          {LINUX_GROUPS.map((group) => (
            <CommandRows key={group.title} group={group} copied={copied} copy={copy} />
          ))}
        </section>

        <section aria-labelledby="special-commands-windows">
          <h3 id="special-commands-windows">Windows commands</h3>
          <p className="special-commands__note">
            Each one says its shell — cmd is the classic terminal window, PowerShell is the newer one.
          </p>
          {WINDOWS_GROUPS.map((group) => (
            <CommandRows key={group.title} group={group} copied={copied} copy={copy} />
          ))}
        </section>
      </div>
    </FloatingWindow>
  );
}
