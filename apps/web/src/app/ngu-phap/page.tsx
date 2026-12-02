import { grammarPoints } from "@/modules/grammar/grammar.server";
import { GrammarBrowser } from "@/modules/grammar/browser";

export default function Page() {return <GrammarBrowser points={grammarPoints}/>;}
