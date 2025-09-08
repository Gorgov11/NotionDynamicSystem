import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type Organization, type Page } from '@shared/schema';

interface WorkspaceContextType {
  currentOrganization: Organization | null;
  setCurrentOrganization: (org: Organization | null) => void;
  currentPage: Page | null;
  setCurrentPage: (page: Page | null) => void;
  organizations: Organization[];
  isLoadingOrganizations: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [currentOrganization, setCurrentOrganization] = useState<Organization | null>(null);
  const [currentPage, setCurrentPage] = useState<Page | null>(null);

  const { data: organizations = [], isLoading: isLoadingOrganizations } = useQuery<Organization[]>({
    queryKey: ['/api/organizations'],
    retry: false,
  });

  // Set default organization on load
  useEffect(() => {
    if (Array.isArray(organizations) && organizations.length > 0 && !currentOrganization) {
      setCurrentOrganization(organizations[0]);
    }
  }, [organizations, currentOrganization]);

  return (
    <WorkspaceContext.Provider
      value={{
        currentOrganization,
        setCurrentOrganization,
        currentPage,
        setCurrentPage,
        organizations,
        isLoadingOrganizations,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
