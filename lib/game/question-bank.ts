import type { StageKey } from "@/lib/game/types";

export interface SeedQuestion {
  stageKey: StageKey;
  prompt: string;
  answers: Array<{ label: string; points: number }>;
}

export const QUESTION_BANK: SeedQuestion[] = [
  {
    stageKey: "semi_final_1",
    prompt: "Name a popular programming language.",
    answers: [
      { label: "Python", points: 50 },
      { label: "Java", points: 40 },
      { label: "C++", points: 30 },
      { label: "JavaScript", points: 20 },
      { label: "C", points: 10 },
    ],
  },
  {
    stageKey: "semi_final_1_tiebreaker",
    prompt: "Name something students forget before a symposium presentation.",
    answers: [
      { label: "Laptop Charger", points: 45 },
      { label: "Slides Clicker", points: 35 },
      { label: "ID Card", points: 25 },
      { label: "Water Bottle", points: 15 },
      { label: "Presentation Notes", points: 10 },
    ],
  },
  {
    stageKey: "semi_final_2",
    prompt: "Name a place on campus where students gather between sessions.",
    answers: [
      { label: "Cafeteria", points: 45 },
      { label: "Auditorium Lobby", points: 35 },
      { label: "Library", points: 25 },
      { label: "Courtyard", points: 15 },
      { label: "Department Hallway", points: 10 },
    ],
  },
  {
    stageKey: "semi_final_2_tiebreaker",
    prompt: "Name something a hackathon team always asks for.",
    answers: [
      { label: "Wi-Fi Password", points: 40 },
      { label: "Extension Board", points: 30 },
      { label: "Coffee", points: 20 },
      { label: "API Key", points: 15 },
      { label: "Mentor Help", points: 10 },
    ],
  },
  {
    stageKey: "final",
    prompt: "Name a tech skill students think employers value the most.",
    answers: [
      { label: "Problem Solving", points: 45 },
      { label: "Coding", points: 35 },
      { label: "Communication", points: 25 },
      { label: "Teamwork", points: 15 },
      { label: "System Design", points: 10 },
    ],
  },
  {
    stageKey: "final_tiebreaker",
    prompt: "Name something every event host hopes the audience will do.",
    answers: [
      { label: "Cheer Loudly", points: 40 },
      { label: "Participate", points: 30 },
      { label: "Stay Seated", points: 20 },
      { label: "Applaud", points: 15 },
      { label: "Take Photos", points: 10 },
    ],
  },
];
