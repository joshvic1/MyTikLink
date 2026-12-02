import Domains from './Domains';
import Leads from './Leads';
import AffiliateManagement from './AffiliateManagement';
import FirstChoice from './FirstChoice';
import AutoRenewals from './AutoRenewals';
import WhatsAppAutomations from './WhatsAppAutomations';
import FeatureSuggestions from './FeatureSuggestions';
import Adoption from './Adoption';
import dynamic from 'next/dynamic';
import Shell,{useAdmin} from './Shell';
import StorefrontCalls from './StorefrontCalls';
function StoreRecords({module}){const {actor}=useAdmin();return actor.role==='storefront_calls'?<StorefrontCalls/>:<Records module={module}/>}
import {Loading} from './Shared';
const QuickReplies=dynamic(()=>import('./QuickReplies'),{loading:Loading});
const SubscriberAnalytics=dynamic(()=>import('./SubscriberAnalytics'),{loading:Loading});
const Overview=dynamic(()=>import('./Overview'),{loading:Loading});
const Records=dynamic(()=>import('./Records'),{loading:Loading});
const Staff=dynamic(()=>import('./Staff'),{loading:Loading});
const Special=dynamic(()=>import('./Special'),{loading:Loading});
const Earnings=dynamic(()=>import('./Earnings'),{loading:Loading});
export default function ControlApp({module='overview'}){return <Shell module={module}>{module==='earnings'?<Earnings/>:module==='quick-replies'?<QuickReplies/>:module==='domains'?<Domains/>:module==='crm'?<Leads/>:module==='affiliate'?<AffiliateManagement/>:module.startsWith('subscriber-')?<SubscriberAnalytics key={module} view={module.slice(11)}/>:module==='first-choice'?<FirstChoice/>:module==='auto-renewals'?<AutoRenewals/>:module==='whatsapp-automations'?<WhatsAppAutomations/>:module==='feature-suggestions'?<FeatureSuggestions/>:module==='adoption'?<Adoption/>:['overview','analytics','revenue'].includes(module)?<Overview key={module} module={module}/>:module==='staff'?<Staff/>:['plans','health','inbox','automations','roles','settings','themes'].includes(module)?<Special key={module} module={module}/>:<StoreRecords key={module} module={module}/>}</Shell>;}
