/**
 * SPECIAL COMMANDS — the Captain's cheat sheet (owner order
 * 2026-11-28 ~14:49 CST): "Area for Special Commands, because I
 * know you have all Linux commands, Windows commands for me to
 * learn from. Have a cheat sheet. Also make one for this that
 * you just gave me about when I start the computer having
 * everything work up — the bash code — put that in there as
 * well."
 *
 * Content lives here as plain data — sections, groups, one
 * command per entry with a few plain words on what it does —
 * so a new command is one line added, never a restructure.
 * The window (SpecialCommandsWindow.tsx) only renders this.
 */

export type CommandEntry = {
  /** The command itself, exactly as it is typed. */
  command: string;
  /** A few plain words: what it does, enough to act on. */
  plain: string;
  /** Windows only: which shell the command belongs to, when it matters. */
  shell?: "cmd" | "PowerShell";
};

export type CommandGroup = {
  title: string;
  entries: CommandEntry[];
};

/**
 * THE BOOT BLOCK — verbatim, exactly as given to him in chat
 * (2026-11-28): paste once into the Parrot's terminal and AUGI
 * opens full screen every time the computer starts. Do not
 * reformat; the test pins its key lines word for word.
 */
export const BOOT_BLOCK = `mkdir -p ~/.local/bin ~/.config/autostart
cat > ~/.local/bin/augi-boot.sh << 'EOF'
#!/bin/bash
for i in $(seq 1 60); do
  curl -s -o /dev/null http://127.0.0.1:8081/ && break
  sleep 2
done
BROWSER=$(command -v google-chrome-stable || command -v google-chrome || command -v chromium || command -v chromium-browser)
exec "$BROWSER" --start-fullscreen --no-first-run --disable-infobars http://127.0.0.1:8081/
EOF
chmod +x ~/.local/bin/augi-boot.sh
cat > ~/.config/autostart/augi-fullscreen.desktop << 'EOF'
[Desktop Entry]
Type=Application
Name=AUGI Full Screen
Exec=/home/blackhatter/.local/bin/augi-boot.sh
X-GNOME-Autostart-enabled=true
EOF`;

export const BOOT_PLAIN =
  "Paste this once into the Parrot's terminal. From then on, power on and AUGI opens full screen by itself.";

export const BOOT_NOTE = "F11 drops it back to a normal window.";

export const LINUX_GROUPS: CommandGroup[] = [
  {
    title: "Moving around",
    entries: [
      { command: "pwd", plain: "Show where you are." },
      { command: "ls", plain: "List what is in this folder." },
      { command: "ls -la", plain: "List everything, hidden files too." },
      { command: "cd foldername", plain: "Go into a folder." },
      { command: "cd ..", plain: "Go up one folder." },
      { command: "cd ~", plain: "Go home." },
    ],
  },
  {
    title: "Files",
    entries: [
      { command: "cp file copy", plain: "Copy a file." },
      { command: "mv old new", plain: "Move a file, or rename it." },
      { command: "rm file", plain: "Delete a file. Gone for good — careful." },
      { command: "mkdir foldername", plain: "Make a new folder." },
      { command: "touch file", plain: "Make a new empty file." },
      { command: "cat file", plain: "Show the whole file." },
      { command: "less file", plain: "Read a file page by page. q quits." },
      { command: "nano file", plain: "Edit a file right in the terminal." },
    ],
  },
  {
    title: "Finding things",
    entries: [
      { command: "find . -name '*.txt'", plain: "Hunt for files by name." },
      { command: "grep word file", plain: "Search for a word inside a file." },
      { command: "which program", plain: "Show where a program lives." },
      { command: "locate file", plain: "Fast file lookup, if it is installed." },
    ],
  },
  {
    title: "Permissions",
    entries: [
      { command: "chmod +x file", plain: "Make a file runnable." },
      { command: "chmod 644 file", plain: "Set who can read and write a file, by number." },
      { command: "chown user file", plain: "Change who owns a file (usually with sudo)." },
      { command: "sudo command", plain: "Run one command as the boss. It asks your password." },
      {
        command: "ls -l",
        plain: "The letters at the left: r = read, w = write, x = run. Three sets: owner, group, everyone.",
      },
    ],
  },
  {
    title: "Processes & services",
    entries: [
      { command: "ps aux", plain: "List everything running right now." },
      { command: "top", plain: "Live view of what is running. q quits. htop is the nicer one, if installed." },
      { command: "kill 1234", plain: "Stop a process by its number (from ps or top)." },
      { command: "systemctl status augie", plain: "Is a service up? Use any service name." },
      { command: "sudo systemctl start augie", plain: "Start a service now." },
      { command: "sudo systemctl stop augie", plain: "Stop a service now." },
      { command: "sudo systemctl restart augie", plain: "Restart a service." },
      { command: "sudo systemctl enable augie", plain: "Make a service start at boot." },
      { command: "journalctl -u augie", plain: "Read a service's log." },
      { command: "journalctl -f", plain: "Watch the log live as it happens." },
    ],
  },
  {
    title: "Network",
    entries: [
      { command: "ip a", plain: "Show this machine's network addresses." },
      { command: "ping 10.0.0.1", plain: "Ask an address if it is alive. Ctrl+C stops." },
      { command: "ss -tlnp", plain: "Show what ports are listening, and who holds them." },
      { command: "curl http://127.0.0.1:8081/", plain: "Fetch a page or knock on a local service." },
      { command: "nmcli device status", plain: "Show the Wi-Fi and network connections." },
      { command: "tailscale status", plain: "Show the tailnet — who is online, who is stale." },
      { command: "ssh user@address", plain: "Log into another machine." },
    ],
  },
  {
    title: "Disk & system",
    entries: [
      { command: "df -h", plain: "How full is each disk." },
      { command: "du -sh folder", plain: "How big is a folder." },
      { command: "lsblk", plain: "List the disks and their parts." },
      { command: "free -h", plain: "How much memory is free." },
      { command: "uname -a", plain: "What system and kernel this is." },
      { command: "uptime", plain: "How long since boot, and how busy." },
      { command: "hostnamectl", plain: "This machine's name and system details." },
    ],
  },
  {
    title: "Packages (Mint / Debian)",
    entries: [
      { command: "sudo apt update", plain: "Refresh the list of available packages." },
      { command: "sudo apt install name", plain: "Install a program." },
      { command: "sudo apt remove name", plain: "Remove a program." },
      { command: "dpkg -l", plain: "List everything installed." },
    ],
  },
  {
    title: "Archives",
    entries: [
      { command: "tar -czf out.tar.gz folder", plain: "Pack a folder into a .tar.gz." },
      { command: "tar -xzf file.tar.gz", plain: "Unpack a .tar.gz here." },
      { command: "zip -r out.zip folder", plain: "Pack a folder into a .zip." },
      { command: "unzip file.zip", plain: "Unpack a .zip here." },
    ],
  },
];

export const WINDOWS_GROUPS: CommandGroup[] = [
  {
    title: "Moving around",
    entries: [
      { command: "cd foldername", plain: "Go into a folder.", shell: "cmd" },
      { command: "dir", plain: "List what is in this folder.", shell: "cmd" },
    ],
  },
  {
    title: "Files",
    entries: [
      { command: "copy file copy", plain: "Copy a file.", shell: "cmd" },
      { command: "move old new", plain: "Move a file, or rename it.", shell: "cmd" },
      { command: "del file", plain: "Delete a file. Careful.", shell: "cmd" },
      { command: "mkdir foldername", plain: "Make a new folder.", shell: "cmd" },
      { command: "type file", plain: "Show the whole file.", shell: "cmd" },
    ],
  },
  {
    title: "Finding things",
    entries: [
      { command: "where program", plain: "Show where a program lives.", shell: "cmd" },
      { command: "findstr word file", plain: "Search for a word inside a file.", shell: "cmd" },
    ],
  },
  {
    title: "Network",
    entries: [
      { command: "ipconfig", plain: "Show this machine's network addresses.", shell: "cmd" },
      { command: "ping address", plain: "Ask an address if it is alive. Ctrl+C stops.", shell: "cmd" },
      { command: "tracert address", plain: "Show the road a connection takes, hop by hop.", shell: "cmd" },
      { command: "netstat -ano", plain: "Show open connections and ports, with the program's number.", shell: "cmd" },
      { command: "nslookup name", plain: "Look up a name's address.", shell: "cmd" },
    ],
  },
  {
    title: "Processes & services",
    entries: [
      { command: "tasklist", plain: "List everything running right now.", shell: "cmd" },
      { command: "taskkill /PID 1234", plain: "Stop a process by its number (from tasklist).", shell: "cmd" },
      { command: "Get-Service", plain: "List the services and which are running.", shell: "PowerShell" },
      { command: "Start-Service name", plain: "Start a service.", shell: "PowerShell" },
      { command: "Stop-Service name", plain: "Stop a service.", shell: "PowerShell" },
    ],
  },
  {
    title: "System info",
    entries: [
      { command: "systeminfo", plain: "Full details about this machine and its Windows.", shell: "cmd" },
      { command: "hostname", plain: "This machine's name.", shell: "cmd" },
      { command: "whoami", plain: "Who you are signed in as.", shell: "cmd" },
    ],
  },
  {
    title: "Packages (winget)",
    entries: [
      { command: "winget list", plain: "List everything installed.", shell: "cmd" },
      { command: "winget install name", plain: "Install a program.", shell: "cmd" },
      { command: "winget upgrade", plain: "Show what can be updated.", shell: "cmd" },
    ],
  },
  {
    title: "Everyday",
    entries: [
      { command: "cls", plain: "Clear the screen.", shell: "cmd" },
      { command: "help", plain: "List the built-in commands.", shell: "cmd" },
      { command: "exit", plain: "Close the terminal.", shell: "cmd" },
    ],
  },
];
