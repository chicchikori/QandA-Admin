export class Device {
  isMobile: boolean;
  styleLink: HTMLLinkElement;
  private static device_hash: string;
  constructor() {
    const ua = navigator.userAgent;
    this.isMobile =
      ua.includes("iPhone") ||
      ua.includes("iPod") ||
      (ua.includes("Android") && ua.includes("Mobile"));
    this.styleLink = document.querySelector("#stylesheet") as HTMLLinkElement;
    Device.device_hash = localStorage.getItem("device_hash") as string;

    if (this.isMobile) {
      this.styleLink.setAttribute("href", "/style/sp.css");
    } else {
      this.styleLink.setAttribute("href", "/style/pc.css");
    }
  }

  static async getDeviceHash() {
    if (this.device_hash !== "") {
      return this.device_hash;
    }
    const raw = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    ].join("|");

    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(raw),
    );

    const device_hash = this.bufferToHex(hash);
    this.device_hash = device_hash;
    localStorage.setItem("device_hash", device_hash);
    return device_hash;
  }

  private static bufferToHex(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
}
