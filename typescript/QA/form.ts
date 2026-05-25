import { Device } from "../device.js";

export class Form {
  textarea: HTMLTextAreaElement;
  formField: HTMLFormElement;
  submitButton: HTMLButtonElement;
  subheight: number;
  private onAddCallback: (json: string) => void;

  constructor(device: Device, onAddCallback: (json: string) => void) {
    this.onAddCallback = onAddCallback;
    this.textarea = document.querySelector(
      "#formTextarea",
    ) as HTMLTextAreaElement;

    this.formField = document.querySelector("#formField") as HTMLFormElement;

    this.submitButton = document.querySelector(
      "#submitButton",
    ) as HTMLButtonElement;

    this.subheight = device.isMobile ? 104 : 50;

    this.textarea.addEventListener("focusin", () => {
      this.textareaFocusIn();
    });
    this.textarea.addEventListener("focusout", () => {
      if (this.textarea.value == "") {
        this.textareaFocusOut();
      }
    });
    this.textarea.addEventListener("input", () => this.adjustHeight());
    this.formField.addEventListener("submit", async (e) => {
      e.preventDefault();
      this.send();
      this.textarea.value = "";
      this.adjustHeight();
      this.textareaFocusOut();
    });
  }

  adjustHeight() {
    const height = this.auto_form_ta_height(this.textarea);
    this.formField.style.height = height + this.subheight + "px";
  }

  textareaFocusIn() {
    this.formField.classList.add("extend");
  }

  textareaFocusOut() {
    this.formField.classList.remove("extend");
    this.resetHeight(this.formField);
  }

  private auto_form_ta_height(element: HTMLTextAreaElement): number {
    element.style.height = "5px";
    const height = element.scrollHeight;
    element.style.height = height + "px";
    return height;
  }

  private resetHeight(element: HTMLElement) {
    element.style.height = "";
  }

  private async send() {
    const text = this.textarea.value;
    const device_hash = await Device.getDeviceHash();

    // サーバーに送る
    const res = await fetch("/api/submit/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text,
        device_hash: device_hash,
      }),
    });
    const jsonText = await res.text();
    const json = JSON.parse(jsonText);
    this.onAddCallback?.(json);
  }
}
