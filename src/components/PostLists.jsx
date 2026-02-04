/* eslint-disable no-unused-vars */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addPost, fetchPosts, fetchTags } from "../api/api";
import { useState } from "react";

/*
In React Query (also known as TanStack Query), 
staleTime is the duration for which fetched data is considered "fresh". As long as the data is fresh, 
it will always be read directly from the cache without triggering any network requests. 

By default, the staleTime is set to 0 milliseconds. 
This means that data is considered stale immediately after it's fetched.

Once the staleTime has passed, the data is marked as stale. 
When a query instance mounts, the window is refocused, 
the network reconnects, or a manual refetch is triggered,
 React Query may initiate a background refetch to get the latest data from the server.
 */

/* gcTime determines how long inactive query data remains in the cache before being removed from memory, 
 which defaults to 5 minutes. staleTime is about data freshness and network requests, 
 while gcTime is about memory management.  
 Scroll to bottom for staleTime vs gcTime
 */

const PostList = () => {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const {
    data: postData,
    isError,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["posts", { page }],
    queryFn: () => fetchPosts(page),
    staleTime: 1000 * 60 * 5,
    // gcTime:0,
    // refetchInterval:1000*5,
  });

  const { data: tagsData } = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
    // because this is constant
    staleTime: Infinity,
  });

  const {
    mutate,
    isError: isPostError,
    isPending,
    error: postError,
    reset,
  } = useMutation({
    mutationFn: addPost,
    // runs before the mutation happens
    onMutate: () => {},
    // runs after the mutation
    onSuccess: (data, variables, context) => {
      // we need to invalidate the previosuly cached results after we do our mutation
      //i.e add a post
      queryClient.invalidateQueries({
        queryKey: ["posts", { page }],
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = formData.get("title");
    const tags = Array.from(formData.keys()).filter(
      (key) => formData.get(key) === "on",
    );

    if (!title || !tags) return;

    mutate({ id: postData?.data?.length + 1, title, tags });

    e.target.reset(); // reset form
  };
  console.log(postData, isLoading);
  return (
    <div className="container">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter your post."
          className="postbox"
          name="title"
        />
        <div className="tags">
          {tagsData?.map((tag) => {
            return (
              <div key={tag}>
                <input name={tag} id={tag} type="checkbox" />
                <label htmlFor={tag}>{tag}</label>
              </div>
            );
          })}
        </div>
        <button>Post</button>
      </form>
      {isLoading && isPending && <p>Loading...</p>}
      {isError && <p>{error?.message}</p>}
      {isPostError && <p onClick={() => reset()}>Unable to Post</p>}
      {postData?.data?.map((post) => {
        return (
          <div key={post.id} className="post">
            <div>{post.title}</div>
            {post.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        );
      })}
      {/* Pagination */}
      <div className="pages">
        <button
          onClick={() => setPage((old) => Math.max(old - 1, 0))}
          disabled={!postData?.prev}
        >
          Previous Page
        </button>
        <span>{page}</span>
        <button
          onClick={() => {
            setPage((old) => old + 1);
          }}
          // Disable the Next Page button until we know a next page is available
          disabled={!postData?.next}
        >
          Next Page
        </button>
      </div>
    </div>
  );
};

export default PostList;

/*
  A Concrete Example
  Imagine you set staleTime: 1 minute and gcTime: 5 minutes.
  12:00 PM (Fetch): You open the Profile Page. Data is fetched. It is "Fresh."
  12:00:30 PM (Fresh): You navigate to Settings and then back to Profile.
  Since it's within 1 minute, the data is still Fresh.
  Result: No network request; data is served instantly.
  12:01:30 PM (Stale): You navigate away and back to Profile again.
  It has been > 1 minute, so the data is now Stale.
  Result: React Query shows the old data (from cache) instantly, but triggers a background refetch to update it.
  12:05:00 PM (Inactive): You leave the Profile Page for another part of the app.
  The query becomes "inactive" because no components are using it.
  The gcTime 5-minute timer starts now.
  12:11:00 PM (Garbage Collected): You return to the Profile Page.
  It has been 6 minutes since the query became inactive, exceeding the 5-minute gcTime.
  Result: The data was deleted from memory to save space. You see a loading spinner (hard loading state) while a fresh network request is made. 
*/
