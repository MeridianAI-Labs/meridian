import { readFileSync } from 'node:fs';
import { esc, figure } from './components.mjs';
import { border, ledger, minds, outlook, revenue } from './robots-figures.mjs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const companies = JSON.parse(read('./data/robots-companies.json'));
const facts = JSON.parse(read('./data/robots-facts.json'));
const sourceCount = new Set(facts.map(r => r.source_url)).size;

const S = {
  mofcom: 'https://www.mofcom.gov.cn/zwgk/zcfb/art/2026/art_15dd5d4a7e144c8ebbe2ce80f446d05f.html',
  fcc: 'https://docs.fcc.gov/public/attachments/DOC-423682A1.txt',
  sidley: facts.find(r => r.source_url?.includes('sidley.com')).source_url,
  softbank: 'https://group.softbank/en/news/press/20261106',
  ifr: 'https://ifr.org/img/worldrobotics/Executive_Summary_WR_2026_-_Industrial_Robots.pdf',
  ifrPress: 'https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally',
  idc: 'https://www.idc.com/?p=121156',
  idcApril: 'https://www.idc.com/resource-center/blog/humanoid-robotics-commercialization-2026/',
  goldman: facts.find(r => r.source_url?.includes('247wallst')).source_url,
  bofa: 'https://institute.bankofamerica.com/content/dam/transformation/physical-ai-part-2.pdf',
  robo: 'https://arxiv.org/abs/2510.17950',
  helix: 'https://unite.ai/figure-introduces-helix-2-5-tested-zero-shot-in-30-unseen-homes',
  siemens: 'https://arxiv.org/abs/2605.27461',
  ubtech: facts.find(r => r.source_url?.includes('irishtimes')).source_url,
  unitree: companies.find(c => c.name === 'Unitree').source,
  agility: companies.find(c => c.name === 'Agility Robotics').source,
  nvidia: 'https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world',
  gemini: 'https://bostondynamics.com/blog/boston-dynamics-unveils-new-atlas-robot-to-revolutionize-industry/',
  apptronik: 'https://apptronik.com/news-collection/welcome-to-robot-park-where-apptroniks-apollo-goes-to-work',
  usgs: 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-rare-earths.pdf',
  magnets: 'https://www.mofcom.gov.cn/zwgk/zcfb/art/2025/art_9c2108ccaf754f22a34abab2fedaa944.html',
  eu: 'https://osha.europa.eu/en/legislation/directive/regulation-20231230eu-machinery',
  jrc: facts.find(r => r.source_url?.includes('joint-research-centre')).source_url,
  plan: 'https://www.gov.cn/yaowen/liebiao/202603/content_7062633.htm',
  japan: facts.find(r => r.source_url?.includes('ai09_0105')).source_url,
  korea: 'https://www.motir.go.kr/kor/article/ATCL3f49a5a8c/170404/view',
  parts: 'https://kr-asia.com/us-robot-curbs-lay-bare-industrys-dependence-on-chinese-parts',
  rur: 'https://www.gutenberg.org/ebooks/59112',
};
const a = (key, text) => `<a href="${esc(S[key])}">${text}</a>`;

const figures = {
  border: figure({
    body: border(),
    caption: '<b>Who lets what through.</b> Red marks the two closed doors: China’s on the mind and America’s on the body. This is a simplified reading of the rules, not legal advice.',
  }),
  minds: figure({
    body: minds(),
    caption: '<b>Where seventeen robot makers get their AI.</b> Each red disc is a source of models or the tools to build them. NVIDIA is also one of the twenty companies we followed. The other two, Skild AI and Physical Intelligence, sell models and make no robots.',
  }),
  revenue: figure({
    body: revenue(companies) + ledger(companies),
    caption: '<b>Change in revenue, latest year against the one before.</b> The eleven companies with two comparable years. Small numbers grow fast, so read each bar with the revenue beside it. KUKA’s figure covers the whole group, NVIDIA’s includes cars, and Doosan’s comes from the press.',
  }),
};

const forecasters = [
  ['IDC', 750, 510, 'Up from 510,000 five months earlier', S.idc],
  ['Goldman Sachs', 890, 256, 'Up from 256,000', S.goldman],
  ['Bank of America', 1200, 1000, 'Up from 1 million a year earlier', S.bofa],
];
const outlookFigure = figure({
  body: outlook(forecasters),
  caption: '<b>Humanoids shipped in 2030, according to three forecasters.</b> The ring marks each firm’s previous forecast and the disc its current one. Each sets its own definition of a humanoid. Goldman’s numbers were read in press coverage.',
});

export default function robots(author) {
  const title = 'A Mind at the Border';
  const summary = 'China is about to license the software that teaches robots to walk. The US has closed its door to new foreign-made ones. How the robot industry is preparing for AI, and what we expect by 2030.';
  return {
    slug: 'robots-2030', lang: 'en', date: '2026-12-22', layout: 'note', columnCover: true,
    title, summary, heroLines: [title, 'How the robot industry is preparing for AI'], kind: 'Forecast', status: 'Forecast, not peer reviewed',
    authors: [author], topics: ['Robotics', 'Geopolitics', 'Forecasting'],
    cover: 'robots-2030.webp',
    coverAlt: 'A robot with an empty head stands before a tall red wall. On the other side, a small tangle of light sits in a glass case. A thin thread runs from the robot to the wall.',
    coverCaption: 'The Great Wall was built to keep bodies out. This one keeps a mind in.',
    articleStyle: read('./assets/robots/article.css'),
    articleScript: 'robots/toc.js',
    links: [{ label: 'Download the data (CSV)', href: '../../assets/robots/facts.csv' }],
    stats: [
      { value: '603,307', label: 'Industrial robots installed in 2025' },
      { value: '~25,000', label: 'Humanoids shipped in the first half of 2026' },
      { value: '69%', label: 'Of them went to labs, schools, shows, state data centers and similar uses' },
      { value: 'Dec 29', label: 'China’s licences for legged robots begin' },
    ],
    lede: 'On December 29, China starts licensing exports of robots with legs. Read the notice closely and you find an exception. Many two-legged machines can still leave the country without a licence. The software that trains them can’t.',
    sections: [
      { id: 'border', title: 'The body may pass', html: `
        <p>${a('mofcom', 'Announcement 63')} covers four things: robots, joints, software and technology. For the robots themselves it sets thresholds. A four-legged machine needs a licence if it weighs 80 kilograms with its battery, or runs at 20 kilometers an hour, or meets any of five other tests. One- and two-legged robots fall outside that part of the rule, unless they can be combined into a machine that falls inside it.</p>
        <p>The software section has no such exception. It names systems for collecting data and training models, and it applies to <em>all types</em> of legged robot. So does the list of technologies, from dexterous hands to deciding which task comes next.</p>
        <p>The United States guards the other side of the door. Since July 28, the Federal Communications Commission has ${a('fcc', 'refused to authorize')} new models of mobile robot produced abroad, whatever the nationality of the maker. Existing models can stay, and a producer can apply for an exemption. A robot assembled in America may still count as foreign if too many of its parts come from elsewhere. ${a('sidley', 'One law firm’s reading')} puts the bar at 65% domestic content through 2028 and 75% after that.</p>
        <p>China is holding on to the mind. America is turning away the body.</p>
        ${figures.border}
        <p>Older companies are caught in this too. SoftBank agreed in 2025 to buy ABB’s robot business for $5.375 billion. On November 4, a Chinese security review ${a('softbank', 'prohibited the purchase')} of the part in China. SoftBank says it is still in close dialogue with ABB.</p>` },
      { id: 'preparing', title: 'Three ways to get a mind', html: `
        <p>For decades an industrial robot was sold to repeat a movement someone had programmed. The new bet is on models that take in a camera image and an instruction, and return a movement. Researchers call them vision-language-action models. Robot makers are preparing for them in three ways.</p>
        <p><strong>Some are building their own.</strong> Tesla, Figure, Unitree, UBTech and AgiBot all want the machine and the model under one roof. Unitree’s ${a('unitree', 'prospectus')} sets aside RMB 2.02 billion for model research, the largest of the four projects its share sale was meant to fund.</p>
        <p><strong>Some are borrowing one.</strong> ${a('gemini', 'Boston Dynamics')} and ${a('apptronik', 'Apptronik')} both work with Google DeepMind. The four giants of factory robotics, Fanuc, Yaskawa, ABB and KUKA, are all ${a('nvidia', 'building on NVIDIA’s tools')}. Rivals in the same factories now share a supplier.</p>
        ${figures.minds}
        <p><strong>Almost everyone is collecting data.</strong> A chatbot could learn from what people had already written. Nobody had spent thirty years uploading the feeling of a stuck drawer. So companies film people doing chores, steer robots by hand and build warehouses where machines practice.</p>
        <p>Here the order of events gets strange. Unitree sold 5,215 humanoids in 2025. The same prospectus tells investors that, through the end of that year, it had not yet collected real-world training data on a large scale. The bodies went first.</p>` },
      { id: 'players', title: 'Who is in the game', html: `
        <p>Is the money arriving? For some. Unitree’s revenue more than quadrupled in 2025. UBTech grew by half and still lost RMB 790 million. The older makers grew more slowly from a far larger base. Fanuc’s robot division rose 15%, ABB’s 3%.</p>
        <p>Then there is Agility, which calls itself the first pure humanoid company listed in the US. Its ${a('agility', 'audited revenue for 2025')} was $1.78 million. Its loss was $138 million.</p>
        ${figures.revenue}
        <p><strong>China</strong> has the volume. It installed ${a('ifr', '59% of the world’s new industrial robots')} in 2025, and its companies shipped ${a('idc', 'more than 95% of humanoids')} in the first half of 2026. ${a('plan', 'The current Five-Year Plan')} names embodied AI as an industry of the future. China also mines most of the world’s ${a('usgs', 'rare earths')} and ${a('magnets', 'licenses exports')} of some of the magnets that go into motors.</p>
        <p><strong>The United States</strong> has much of the capital and the chips. What it lacks is a cheap supply of parts at home. ${a('parts', 'American makers depend on Chinese components')}, so a rule against foreign robots can also make domestic ones harder to build.</p>
        <p><strong>Japan, South Korea and Europe</strong> have the customers and decades of factory experience. ${a('japan', 'Japan’s strategy')} aims for more than 30% of the world market by 2040. ${a('korea', 'South Korea')} wants a shared robot model by 2028. In Europe, the ${a('eu', 'new machinery rules')} apply from January 20, 2027. The EU is home to ${a('jrc', '8% of the world’s humanoid companies')}, by its own researchers’ count.</p>` },
      { id: 'ready', title: 'How ready is the mind?', html: `
        <p>In October 2025, ${a('robo', 'RoboChallenge')} put robot models through 30 tasks on real tabletops. The best one, tuned separately for each task, succeeded 43.7% of the time. Trained once to handle everything, the same model managed 17.7%.</p>
        <p>There has been progress since. In September, ${a('helix', 'Figure reported')} that its robot completed 56% of tasks in 30 homes it had never seen. Without pretraining on video of people, the figure was 9%. That is a large jump, measured by the company that made the robot. A ${a('siemens', 'team at Siemens')} that tried a similar kind of model on one packaging job wrote that its final success rate had fallen short of expectations.</p>
        <p>Speed is another matter. In January, a UBTech executive said its robots were ${a('ubtech', '30% to 50% as productive as a person')} at selected tasks. The International Federation of Robotics, which represents the industry, calls most humanoids ${a('ifr', 'prototypes or pilots')}.</p>
        <p>So here is the strongest case against our own subject. Perhaps AI explains very little of this boom. China has scale, falling costs and a government that buys. Research, schools, performances and state data centers were the main destination for 69% of humanoids shipped in early 2026. If orders kept growing while the models stood still, that explanation would win. Our data can’t yet separate the two.</p>` },
      { id: 'manuscript', title: 'The paper in the strongbox', html: `
        <p>The word <em>robot</em> comes from a Czech play, ${a('rur', '<cite>R.U.R.</cite>')}, by Karel Čapek. A factory on an island ships artificial workers all over the world. The recipe for making them stays behind, on an old sheet of paper in the director’s strongbox.</p>
        <p>When the workers rebel, the people on the island see that the paper is the one thing they have left to trade. A robot can carry a rifle. Without the manuscript it can’t make another robot. By then somebody has put it in the fire.</p>
        <p>Before that, the director has an idea for keeping humanity safe. No more <em>universal</em> robots. He will put a factory in every country, and each will make its own kind, speaking its own language, unable to understand the others. He calls them National Robots.</p>
        <p>He meant it as a precaution.</p>` },
      { id: 'futures', title: 'What we think happens by 2030', html: `
        <p>Here is the ending we find most likely. China still ships most of the world’s humanoids. They have become a normal sight in some factories, warehouses and public places, and each one does a short list of jobs. A robot that can walk into any home and be useful is still being tested.</p>
        <p>Four things in the data point us there.</p>
        <p><strong>China’s lead is too large to vanish in four years.</strong> Its companies shipped ${a('idc', 'more than 95% of humanoids')} in the first half of 2026. That share could fall a long way and still be a majority. American rules can close one market. They do little to slow sales inside China, or the factories that make the parts.</p>
        <p><strong>Sales keep climbing, but we expect them to miss the big forecasts.</strong> To reach IDC’s number, shipments would have to more than double every year for five years. They grew faster than that in early 2026. But 69% of those robots went mainly to labs, schools, shows and state data centers, and there are only so many of those. Factories have to take over, and a factory wants a machine that keeps up with a person.</p>
        ${outlookFigure}
        <p><strong>The mind improves and stays narrow.</strong> The best result we found in unfamiliar homes is 56%, from the company that built the robot. Models still do far better when they are tuned for one task than when they try to do everything. That favors robots with one job in one building.</p>
        <p><strong>The two borders mostly hold.</strong> Rules like these are easier to write than to remove. Chinese robots will tend to run Chinese software, and American robots American software. Other countries will buy from both, or build bodies at home and rent the mind. A trade deal could loosen this. China has suspended export controls before.</p>
        <p>So we expect the industry of 2030 to be much bigger, more Chinese and more divided than today’s, with robots less clever than their videos suggest.</p>` },
      { id: 'wrong', title: 'Two ways we could be wrong', html: `
        <p><strong>The mind could catch up early.</strong> Suppose that by 2028 an independent test shows robots finishing nine tasks in ten in homes they have never seen. Homes and small businesses would start buying, and even the largest forecasts could look timid. Whoever owned that model would matter more than whoever built the most bodies.</p>
        <p><strong>The money could tire first.</strong> If orders from labs and governments slow before factories step in, many young companies will run out of time. Ordinary industrial robots would go on doing most of the work, as they do now. The sign to watch is the share of humanoids sold to customers who come back for more.</p>
        <p>We find the slow ending more likely than the fast one. Either would surprise us less than China losing its lead.</p>` },
      { id: 'scoring', title: 'How to check us', html: `
        <p>A prediction that can’t fail isn’t worth much. By the end of 2031, once the numbers for 2030 are out, we’ll come back to these five statements.</p>
        <ul>
          <li>Chinese companies ship at least 80% of the humanoids IDC counts in 2030.</li>
          <li>IDC counts fewer than 750,000 humanoids shipped that year.</li>
          <li>Fewer humanoids are shipped than industrial robots are installed, by the IFR’s count.</li>
          <li>No independent test in at least 30 unfamiliar homes has reported 90% of tasks fully completed.</li>
          <li>China still licenses legged-robot software, and the US still restricts new foreign-made robots.</li>
        </ul>
        <p>We’ll publish what we got right and what we got wrong on this page, with the same prominence.</p>` },
      { id: 'author', title: 'Data, method and citation', html: `
        <p>The dataset holds ${facts.length} entries from ${sourceCount} sources, collected on December 21, 2026. Each row says who reported the number and whether it was audited, stated by the company, estimated or taken from the press. Blank values mean we found no disclosure. <a href="../../assets/robots/facts.csv" download>Download it as CSV</a>.</p>
        <p>This article is by Matheus Santos Rodrigues, who set the question and directed the research. Several AI systems helped gather the sources, build the dataset, draft the text and make the cover. At least one of them competes with models made by companies discussed here.</p>
        <p>Before publication, we compared the main figures and rules in the text with their sources. Goldman Sachs’s forecast, Doosan’s revenue and Figure’s test were read in press coverage. Many entries in the wider dataset were read only once, and the study has had no outside review.</p>
        <p>To cite this article: Rodrigues, M. S. (2026). <cite>${title}</cite>. Meridian. <a href="https://meridianpapers.com/research/robots-2030/">meridianpapers.com/research/robots-2030</a></p>` },
    ],
  };
}
