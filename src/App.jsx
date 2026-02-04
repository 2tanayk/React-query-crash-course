import "./App.css";
import PostList from "./components/PostLists";
// import { fetchPosts } from "./api/api";
// import { useQuery } from "@tanstack/react-query";

function App() {
  //instead of creating state of all of this, react query provides it for us
  // key is to uniquely identify a query
  // const { data, isLoading } = useQuery({
  //   queryKey: ["posts"],
  //   queryFn: fetchPosts,
  // });

  // console.log(data, isLoading);
  return (
    <div>
      <h2 className="title">My Posts</h2>
      <PostList />
    </div>
  );
}

export default App;
