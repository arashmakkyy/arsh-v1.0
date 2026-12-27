import { SignIn, type SignInAccount } from "../../components/arsh/blocks/sign-in";
import { people } from "../_shared/media";

const accounts: SignInAccount[] = people.slice(0, 5).map((entry) => ({
  name: entry.name,
  email: `${entry.id}@northwind.studio`,
  photo: entry.src,
}));

export function SignInDemo() {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-auto bg-background p-6">
      <SignIn accounts={accounts} demoCode="482913" />
    </div>
  );
}
