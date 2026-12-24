import { NotesLibrary } from "@/components/notes/notes-library";
import { loadNotes } from "@/lib/notes";

export const metadata = { title: "Notes", description: "Interactive notes for IIT Madras BS courses, with simulations, real cases, interview questions and a self-check." };

export default function NotesPage() {
  return <NotesLibrary sets={loadNotes()} />;
}
