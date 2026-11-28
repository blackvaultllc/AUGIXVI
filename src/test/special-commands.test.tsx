import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SpecialCommandsWindow } from "@/avatar/SpecialCommandsWindow";
import { BOOT_BLOCK, LINUX_GROUPS, WINDOWS_GROUPS } from "@/avatar/specialCommands";

describe("the special commands window — his cheat sheet", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens with all three sections standing", () => {
    render(<SpecialCommandsWindow onClose={vi.fn()} />);
    expect(screen.getByLabelText("Special Commands")).toBeInTheDocument();
    expect(screen.getByText("Special Commands")).toBeInTheDocument();
    expect(screen.getByText("Start AUGI full screen at boot")).toBeInTheDocument();
    expect(screen.getByText("Linux commands")).toBeInTheDocument();
    expect(screen.getByText("Windows commands")).toBeInTheDocument();
  });

  it("the boot block stands verbatim, with the F11 line under it", () => {
    render(<SpecialCommandsWindow onClose={vi.fn()} />);
    const block = screen.getByLabelText("Boot block");
    expect(block.textContent).toBe(BOOT_BLOCK);
    expect(screen.getByText("F11 drops it back to a normal window.")).toBeInTheDocument();
  });

  it("the boot block data carries its key lines word for word", () => {
    expect(BOOT_BLOCK).toContain("cat > ~/.local/bin/augi-boot.sh << 'EOF'");
    expect(BOOT_BLOCK).toContain("curl -s -o /dev/null http://127.0.0.1:8081/ && break");
    expect(BOOT_BLOCK).toContain("--start-fullscreen");
    expect(BOOT_BLOCK).toContain("cat > ~/.config/autostart/augi-fullscreen.desktop << 'EOF'");
    expect(BOOT_BLOCK).toContain("Exec=/home/blackhatter/.local/bin/augi-boot.sh");
    expect(BOOT_BLOCK).toContain("X-GNOME-Autostart-enabled=true");
  });

  it("the boot block copy button copies the block exactly", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<SpecialCommandsWindow onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy the boot block" }));
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(BOOT_BLOCK));
    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: "Copy the boot block" })).toHaveTextContent(
        "Copied",
      ),
    );
  });

  it("the Linux sheet renders its groups and commands with plain words", () => {
    render(<SpecialCommandsWindow onClose={vi.fn()} />);
    for (const title of [
      "Moving around",
      "Files",
      "Finding things",
      "Permissions",
      "Processes & services",
      "Network",
      "Disk & system",
      "Packages (Mint / Debian)",
      "Archives",
    ]) {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    }
    expect(screen.getByText("systemctl status augie")).toBeInTheDocument();
    expect(screen.getByText("Is a service up? Use any service name.")).toBeInTheDocument();
    expect(screen.getByText("tailscale status")).toBeInTheDocument();
    expect(screen.getByText("ss -tlnp")).toBeInTheDocument();
    expect(screen.getByText("tar -xzf file.tar.gz")).toBeInTheDocument();
  });

  it("the Windows sheet renders its groups, commands, and shell labels", () => {
    render(<SpecialCommandsWindow onClose={vi.fn()} />);
    for (const title of ["System info", "Packages (winget)", "Everyday"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(screen.getByText("tracert address")).toBeInTheDocument();
    expect(screen.getByText("netstat -ano")).toBeInTheDocument();
    expect(screen.getByText("Get-Service")).toBeInTheDocument();
    expect(screen.getByText("winget install name")).toBeInTheDocument();
    // The PowerShell entries say their shell on their face.
    expect(screen.getAllByText("PowerShell").length).toBeGreaterThan(0);
    expect(screen.getAllByText("cmd").length).toBeGreaterThan(0);
  });

  it("the sheet data holds every group the order named", () => {
    expect(LINUX_GROUPS.map((g) => g.title)).toEqual([
      "Moving around",
      "Files",
      "Finding things",
      "Permissions",
      "Processes & services",
      "Network",
      "Disk & system",
      "Packages (Mint / Debian)",
      "Archives",
    ]);
    expect(WINDOWS_GROUPS.map((g) => g.title)).toEqual([
      "Moving around",
      "Files",
      "Finding things",
      "Network",
      "Processes & services",
      "System info",
      "Packages (winget)",
      "Everyday",
    ]);
    for (const group of [...LINUX_GROUPS, ...WINDOWS_GROUPS]) {
      expect(group.entries.length).toBeGreaterThan(0);
      for (const entry of group.entries) {
        expect(entry.command.length).toBeGreaterThan(0);
        expect(entry.plain.length).toBeGreaterThan(0);
      }
    }
  });
});
