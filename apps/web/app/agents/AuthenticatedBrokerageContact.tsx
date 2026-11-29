'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/layout/AuthProvider';
import { AuthRequiredPrompt } from '@/components/auth/AuthRequiredAction';
import { supabase } from '@/lib/supabase';

export function AuthenticatedBrokerageContact({ brokerageId }: { brokerageId: string }) {
  const {user,loading:authLoading}=useAuth();
  const [phone,setPhone]=useState<string|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');

  useEffect(()=>{
    if(!user)return;
    let active=true;
    setLoading(true);setError('');
    supabase.from('brokerages').select('public_business_phone').eq('id',brokerageId).eq('is_sample',false).not('source_id','is',null).in('verification_status',['pending','verified']).maybeSingle()
      .then(({data,error})=>{
        if(!active)return;
        if(error){setError('We could not load this business contact. Please try again.');return;}
        setPhone(data?.public_business_phone??null);
      })
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[user,brokerageId]);

  if(authLoading)return <span className="text-xs text-slate-500">Checking account…</span>;
  if(!user)return <AuthRequiredPrompt nextPath="/agents" title="Sign in to view business contact details" description="Create a free GoNest account or sign in to view publicly sourced business contact information." />;
  if(loading)return <span className="text-xs text-slate-500">Loading contact…</span>;
  if(error)return <span role="status" className="text-xs text-rose-600">{error}</span>;
  if(!phone)return <span className="text-xs text-slate-500">Phone number not published</span>;
  const digits=phone.replace(/[^\d+]/g,'');
  return <a href={'tel:'+digits} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700">Call business</a>;
}
