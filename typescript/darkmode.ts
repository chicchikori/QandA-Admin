export class DarkMode {
  darkmode: HTMLDivElement;
  darkIcon: HTMLImageElement;
  constructor() {
    this.darkmode = document.querySelector("#darkmode") as HTMLDivElement;
    this.darkIcon = document.querySelector("#dmIcon") as HTMLImageElement;
    if (localStorage.getItem("darkmode") === "true") {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }

    this.changeDarkmodeImg();

    this.darkmode.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      this.changeDarkmodeImg();
    });
  }

  private changeDarkmodeImg() {
    if (document.body.classList.contains("dark")) {
      this.darkIcon.setAttribute("src", "/icon/dm.svg");
      localStorage.setItem("darkmode", "true");
    } else {
      this.darkIcon.setAttribute("src", "/icon/lm.svg");
      localStorage.setItem("darkmode", "false");
    }
  }
}
