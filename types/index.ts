export interface Me {
  id: number;
  name: string;
  role: string;
}

export interface Message {
  id: number;
  text: string;
  user: { name: string; role: string };
}

// one row in a list of tickets
export interface TicketRow {
  id: number;
  title: string;
  status: string;
  category: string | null;
  priority: string | null;
  user: { name: string };
}

// one full ticket: everything from TicketRow, and two more fields
export interface Ticket extends TicketRow {
  description: string;
  messages: Message[];
}
