import { DisplayQuetion } from "./questions.js";

export class QAMenu {
  private menu: HTMLDivElement;
  private menuWindowDiv: HTMLDivElement;
  private editDiv: HTMLDivElement;
  private deleteDiv: HTMLDivElement;
  constructor(box: HTMLDivElement, editable: boolean, quesion: DisplayQuetion) {
    this.menu = box.firstChild as HTMLDivElement;
    this.menuWindowDiv = document.createElement("div");
    this.menuWindowDiv.classList.add("menuDiv");
    this.editDiv = document.createElement("div");
    this.editDiv.classList.add("menuItem");
    this.editDiv.innerText = "編集";
    this.menuWindowDiv.appendChild(this.editDiv);

    this.menuWindowDiv.style.display = "none";
    this.deleteDiv = document.createElement("div");
    this.deleteDiv.classList.add("menuItem");
    this.deleteDiv.innerText = "削除";
    this.menuWindowDiv.appendChild(this.deleteDiv);
    if (editable) {
      this.menuWindowDiv.classList.add("editable");

      this.editDiv.addEventListener("click", () => {
        quesion.edit();
      });

      this.deleteDiv.addEventListener("click", () => {
        quesion.delete();
      });
    } else {
      this.editDiv.addEventListener("click", () => {
        this.menuWindowDiv.style.display = "none";
      });

      this.deleteDiv.addEventListener("click", () => {
        this.menuWindowDiv.style.display = "none";
      });
    }
    this.menu.firstElementChild?.addEventListener("click", () => {
      this.menuWindowDiv.style.display = "";
    });
    this.menuWindowDiv.addEventListener("mouseleave", () => {
      this.menuWindowDiv.style.display = "none";
    });
    this.menuWindowDiv.addEventListener("blur", () => {
      this.menuWindowDiv.style.display = "none";
    });

    this.menu.appendChild(this.menuWindowDiv);
  }
}
