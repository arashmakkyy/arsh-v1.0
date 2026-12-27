import { BlogGrid } from "../../components/arsh/blocks/blog-grid";
import { blogCategories, blogPosts } from "./sample-data";

export function BlogGridDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background p-6">
      <BlogGrid
        title="Journal"
        description="Product news, design notes and engineering deep dives from the team."
        posts={blogPosts}
        categories={blogCategories}
      />
    </div>
  );
}
