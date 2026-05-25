import { DarkMode } from "../darkmode.js";
import { Device } from "../device.js";
import { Form } from "./form.js";
import { Answer, QAManager, Question, DisplayQuetion } from "./questions.js";

const main = async () => {
  new DarkMode();
  let device = new Device();
  let qaManager = await QAManager.init();
  new Form(device, (json: any) => {
    const answer = Answer.parse(json["answer"]);
    const question = Question.parse(json, answer);
    qaManager.add(
      new DisplayQuetion(
        question,
        () => qaManager.sort(),
        () => qaManager.delete(question.uuid),
      ),
    );
  });
};

main();
