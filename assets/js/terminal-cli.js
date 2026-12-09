document.addEventListener("DOMContentLoaded", () => {
  const output = document.getElementById("cliOutput");
  const input = document.getElementById("cliInput");
  const chips = document.querySelectorAll(".cli-chip");
  if (!output || !input) return;

  const history = [];
  let histIdx = -1;

  const COMMANDS = {
    help: () => [
      "Commandes disponibles :",
      "  whoami     — Profil & formation BUT 2 R&T (Cybersécurité)",
      "  homelab    — État du serveur ThinkPad Linux & Docker",
      "  projects   — Liste de mes réalisations clés",
      "  skills     — Stack Réseaux, Systèmes, Cyber & Dev",
      "  nmap       — Simulation de scan réseau sur le Homelab",
      "  contact    — Liens directs (GitHub, LinkedIn, Email)",
      "  clear      — Nettoyer le terminal"
    ].join("\n"),

    whoami: () => [
      "Noa Jodry — Étudiant BUT 2 Réseaux & Télécommunications",
      "Spécialité : Cybersécurité · IUT de Béthune (Université d'Artois)",
      "Certifications : Cisco Intro to Cybersecurity · NDG Linux · Python Essentials 1",
      "Posture BUT 2 : Niveau analytique & réflexif (41 AC documentés)"
    ].join("\n"),

    homelab: () => [
      "HOST      : thinkpad-srv.local (Linux Mint Server Headless)",
      "SECURITY  : SSH Ed25519 only · UFW default deny · Fail2ban · WireGuard",
      "CONTAINERS:",
      "  [UP] portainer-ce         :9443/tcp  (Supervision Docker)",
      "  [UP] postgres-escapades   :5432/tcp  (Base de données Nos Escapades)",
      "  [UP] n8n-certfr-bot       :5678/tcp  (Veille Cyber -> Discord)",
      "  [UP] wireguard-vpn        :51820/udp (Accès distant chiffré)"
    ].join("\n"),

    projects: () => [
      "1. Homelab ThinkPad Linux/Docker  -> Architecture 24/7 auto-hébergée",
      "2. Nos Escapades                  -> Web Full-Stack + PostgreSQL / Supabase",
      "3. Pipeline Veille Cyber n8n      -> Alertes CERT-FR & CVE vers Discord",
      "4. IPBX d'Entreprise Asterisk     -> VoIP SIP/RTP & provisioning TFTP Cisco",
      "Tape 'lab' ou clique sur l'onglet Lab pour explorer la topologie interactive."
    ].join("\n"),

    skills: () => [
      "[RÉSEAUX]  Cisco IOS, VLAN, STP, OSPF, BGP, HSRP, NAT/PAT, ACL, GPON, Asterisk",
      "[SYSTÈMES] Linux (Ubuntu/Mint/Alpine), Windows Server AD, Docker, VMware ESXi",
      "[CYBER]    Durcissement ANSSI, Pare-feu stateful, DMZ, PKI OpenSSL, Nmap, Wireshark",
      "[DEV/OPS]  Python, Flask, Bash, PowerShell, PostgreSQL, HTML/CSS/JS, n8n, Git"
    ].join("\n"),

    nmap: () => [
      "Starting Nmap 7.94 — scan de 10.10.20.10 (thinkpad-srv.local)",
      "PORT      STATE  SERVICE      NOTES",
      "22/tcp    open   ssh          OpenSSH (clé Ed25519 obligatoire)",
      "443/tcp   open   https        Reverse Proxy TLS 1.3",
      "51820/udp open   wireguard    Tunnel VPN chiffré actif",
      "Nmap done: 1 IP address (1 host up) — surface exposée minimale."
    ].join("\n"),

    contact: () => [
      "Email    : noajodry7@gmail.com",
      "GitHub   : https://github.com/Nowaaa7",
      "LinkedIn : https://www.linkedin.com/in/noa-jodry-8a71953a7/"
    ].join("\n"),

    lab: () => {
      window.location.href = "lab.html";
      return "Ouverture de l'architecture interactive (lab.html)...";
    }
  };

  function appendBlock(cmdText, resultText, isError = false) {
    if (cmdText !== null) {
      const cmdLine = document.createElement("div");
      cmdLine.className = "cli-line";
      const promptSpan = document.createElement("span");
      promptSpan.className = "cli-prompt";
      promptSpan.textContent = "noa@homelab:~$ ";
      const textSpan = document.createElement("span");
      textSpan.className = "cli-cmd";
      textSpan.textContent = cmdText;
      cmdLine.append(promptSpan, textSpan);
      output.appendChild(cmdLine);
    }

    if (resultText) {
      const resLine = document.createElement("div");
      resLine.className = `cli-line cli-out ${isError ? "cli-warn" : ""}`;
      resLine.textContent = resultText;
      output.appendChild(resLine);
    }

    output.scrollTop = output.scrollHeight;
  }

  function runCommand(raw) {
    const clean = raw.trim();
    if (!clean) return;
    history.unshift(clean);
    histIdx = -1;

    const key = clean.toLowerCase().split(/\s+/)[0];
    if (key === "clear") {
      output.innerHTML = "";
      return;
    }

    if (COMMANDS[key]) {
      appendBlock(clean, COMMANDS[key]());
    } else {
      appendBlock(clean, `Commande inconnue : "${key}". Tape "help" pour voir la liste.`, true);
    }
  }

  // Message de bienvenue initial
  appendBlock(null, 'Bienvenue sur le shell interactif de Noa Jodry. Tape "help" ou clique sur une commande ci-dessous.');

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      runCommand(input.value);
      input.value = "";
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (histIdx + 1 < history.length) {
        histIdx++;
        input.value = history[histIdx];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx > 0) {
        histIdx--;
        input.value = history[histIdx];
      } else {
        histIdx = -1;
        input.value = "";
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = input.value.trim().toLowerCase();
      if (!val) return;
      const match = Object.keys(COMMANDS).concat(["clear"]).find((c) => c.startsWith(val));
      if (match) input.value = match;
    }
  });

  output.addEventListener("click", () => input.focus());

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.getAttribute("data-cmd");
      if (cmd) runCommand(cmd);
    });
  });
});