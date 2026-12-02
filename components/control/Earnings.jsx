import Earnings from '../earnings/Earnings';
import {request} from './api';
const api=(path,body,method='GET')=>request('/control/earnings'+path,{method,...(body?{body}:{})});
export default function StaffEarnings(){return <Earnings api={api} admin onConversation={(id,message)=>window.location.assign('/staff?conversation='+id+'&message='+message)}/>;}
