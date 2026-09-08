import { Task } from "./types";

type Action =
  | { type: "add"; task: Task }
  | { type: "toggle"; id: string; done: boolean }
  | { type: "delete"; id: string };

export const reducer = (state: Task[], action: Action): Task[] => {
  switch (action.type) {
    case "add":
      return [action.task, ...state];
    case "toggle":
      return state.map((task) =>
        task.id === action.id ? { ...task, done: action.done } : task,
      );
    case "delete":
      return state.filter((task) => task.id !== action.id);

    default:
      return state;
  }
};
