'use client';
import {createContext,useContext} from 'react';
import type {Catalog} from '@/lib/catalog.mjs';
const CatalogContext=createContext<Catalog|null>(null);
export function CatalogProvider({data,children}:{data:Catalog;children:React.ReactNode}){return <CatalogContext.Provider value={data}>{children}</CatalogContext.Provider>}
export function useCatalog(){const value=useContext(CatalogContext);if(!value)throw new Error('CatalogProvider missing');return value}
