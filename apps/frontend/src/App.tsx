import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CampaignForm } from "./components/CampaignForm";
import CampaignList from "./components/CampaignList";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App: React.FC = () => {
  const [updateTrigger, setUpdateTrigger] = useState(0);

  const handleUpdate = () => {
    setUpdateTrigger((prev) => prev + 1);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
          <CampaignForm onCampaignCreated={handleUpdate} />
          <CampaignList onUpdate={handleUpdate} key={updateTrigger} />
        </div>
      </div>
    </QueryClientProvider>
  );
};

export default App;
