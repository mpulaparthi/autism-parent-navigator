import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { MessageCircleQuestion, ExternalLink, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatResponse } from "@shared/schema";

interface Exchange {
  id: string;
  query: string;
  response: ChatResponse;
}

interface ChatPanelProps {
  state: string | null;
}

function ChatPanel({ state }: ChatPanelProps) {
  const [query, setQuery] = useState("");
  const [exchanges, setExchanges] = useState<Exchange[]>([]);

  const mutation = useMutation({
    mutationFn: async (q: string) => {
      const res = await apiRequest("POST", "/api/chat", { query: q, state });
      return (await res.json()) as ChatResponse;
    },
    onSuccess: (response, q) => {
      setExchanges((prev) => [{ id: `${Date.now()}`, query: q, response }, ...prev]);
      setQuery("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || mutation.isPending) return;
    mutation.mutate(query.trim());
  };

  return (
    <Card className="shadow-sm" data-testid="card-chat-panel">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageCircleQuestion className="w-4.5 h-4.5 text-primary" aria-hidden="true" />
          Ask a question
        </CardTitle>
        <CardDescription>
          Answers are always a direct excerpt from a vetted, cited source — never generated from
          scratch. Try "how do I apply for a Medicaid waiver" or "what is ECI".
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-2 mb-5" data-testid="form-chat">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a question about services, funding, or next steps…"
            aria-label="Question"
            data-testid="input-chat-query"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!query.trim() || mutation.isPending}
            aria-label="Ask"
            data-testid="button-chat-submit"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>

        {mutation.isPending && (
          <div className="space-y-2 mb-4" aria-hidden="true">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}

        {exchanges.length === 0 && !mutation.isPending && (
          <p className="text-sm text-muted-foreground py-6 text-center">
            Your questions and their cited answers will show up here.
          </p>
        )}

        <div className="space-y-5" data-testid="list-chat-exchanges">
          {exchanges.map((ex) => (
            <div key={ex.id} className="space-y-2.5" data-testid={`exchange-${ex.id}`}>
              <p className="text-sm font-medium">{ex.query}</p>
              {ex.response.found ? (
                <ul className="space-y-2.5">
                  {ex.response.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-md bg-muted/60 p-3 text-sm"
                      data-testid={`chat-result-${ex.id}-${idx}`}
                    >
                      <p className="font-medium mb-1">{item.title}</p>
                      <p className="text-foreground/90 mb-2">{item.text}</p>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline underline-offset-2"
                      >
                        {item.sourceName}
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground rounded-md bg-muted/60 p-3">
                  We don't have a vetted resource matching that yet. Try rephrasing, or
                  contribute this resource on GitHub.
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default ChatPanel;
