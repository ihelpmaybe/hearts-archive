/** Ready / Details / live strip — peeled from PostComposeForm. */
import type { PostComposeFormProps } from "./PostComposeForm";
import { PostComposeReady } from "./PostComposeReady";
import { PostComposeDetails } from "./PostComposeDetails";

export function PostComposeSide(p: PostComposeFormProps) {
  return (
    <aside className="post-side">
      <PostComposeReady {...p} />
      <PostComposeDetails {...p} />
    </aside>
  );
}
