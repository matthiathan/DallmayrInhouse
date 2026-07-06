'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { Branch } from '@/types/erp';

interface BranchContextType {
  activeBranch: Branch | null;
  setActiveBranch: (branch: Branch | null) => void;
  branches: Branch[];
  isHQUser: boolean;
}

const defaultBranches: Branch[] = [
  { id: 'branch-1', code: 'JHB-HQ', name: 'Johannesburg HQ' },
  { id: 'branch-2', code: 'CPT-OPS', name: 'Cape Town Operations' },
  { id: 'branch-3', code: 'DUR-OPS', name: 'Durban Coastal Branch' },
];

const BranchContext = createContext<BranchContextType>({
  activeBranch: null,
  setActiveBranch: () => {},
  branches: defaultBranches,
  isHQUser: true,
});

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const [activeBranch, setActiveBranch] = useState<Branch | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('active_branch');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return defaultBranches[0];
        }
      }
    }
    return defaultBranches[0];
  });
  const [branches] = useState<Branch[]>(defaultBranches);
  const [isHQUser] = useState<boolean>(true);

  useEffect(() => {
    if (activeBranch) {
      localStorage.setItem('active_branch', JSON.stringify(activeBranch));
    } else {
      localStorage.removeItem('active_branch');
    }
  }, [activeBranch]);

  return (
    <BranchContext.Provider value={{ activeBranch, setActiveBranch, branches, isHQUser }}>
      {children}
    </BranchContext.Provider>
  );
}

export const useBranch = () => useContext(BranchContext);
