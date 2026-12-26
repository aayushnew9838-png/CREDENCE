import * as React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LandingPage } from '@/pages/LandingPage';
import { MainLayout } from '@/layouts/MainLayout';
import { Dashboard } from '@/pages/Dashboard';
import { NewAssessment } from '@/pages/NewAssessment';
import { DocumentIntelligence } from '@/pages/DocumentIntelligence';
import { Applications } from '@/pages/Applications';
import { RiskAnalytics } from '@/pages/RiskAnalytics';
import { ExplainabilityPage } from '@/pages/ExplainabilityPage';
import { ModelInsights } from '@/pages/ModelInsights';
import { Reports } from '@/pages/Reports';
import { Settings } from '@/pages/Settings';
import { CreditResult } from '@/pages/CreditResult';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app/*" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="assessment" element={<NewAssessment />} />
          <Route path="documents" element={<DocumentIntelligence />} />
          <Route path="applications" element={<Applications />} />
          <Route path="analytics" element={<RiskAnalytics />} />
          <Route path="explainability" element={<ExplainabilityPage />} />
          <Route path="model-insights" element={<ModelInsights />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="result/:id" element={<CreditResult />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
