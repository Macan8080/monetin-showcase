import {isAdmin} from '@/lib/auth';
import {readStore} from '@/lib/store';
import {AdminApp} from '@/components/admin/admin-app';
export const metadata={title:'Panel pengelola',robots:{index:false,follow:false}};
export default async function AdminPage(){const authenticated=await isAdmin();return <main id="main"><AdminApp initial={authenticated?await readStore():null}/></main>}
