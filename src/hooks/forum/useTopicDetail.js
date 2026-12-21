import axiosClient from "@/api/axiosClient";
import { useEffect, useState } from "react";

export function useTopicDetail(topicId) {
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!topicId) return;

    const controller = new AbortController();
    setLoading(true);

    axiosClient
      .get(`/api/forum/topics/${topicId}`, {
        signal: controller.signal,
      })
      .then((res) => {
        setTopic(res.data);

        //  tăng view
        axiosClient.post(`/api/forum/topics/${topicId}/view`);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") setError(true);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [topicId]);

  return { topic, loading, error };
}
