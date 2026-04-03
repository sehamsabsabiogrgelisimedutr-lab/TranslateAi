import { useMutation } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useAnalyzeText() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      userText,
      prompt,
    }: { userText: string; prompt: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.analyzeText(userText, prompt);
    },
  });
}

export function useAnalyzeImage() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      imageBase64,
      prompt,
    }: { imageBase64: string; prompt: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.analyzeImage(imageBase64, prompt);
    },
  });
}
