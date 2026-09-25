import { Footer, Header, Icon } from './StoreShell'

export function ServicePage({eyebrow,title,intro,icon,children}){
 return <div dir="rtl"><Header/><main className="service-page"><section className="service-hero"><div className="wrap"><span className="service-icon"><Icon>{icon}</Icon></span><span className="service-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p></div></section><section className="wrap service-content">{children}</section></main><Footer/></div>
}
export function InfoCard({icon,title,children}){return <article className="info-card"><Icon>{icon}</Icon><div><h2>{title}</h2><p>{children}</p></div></article>}
