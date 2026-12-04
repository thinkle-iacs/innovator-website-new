<script lang="ts">
	import type { InnovatorPost } from '$lib/api';
	import { reportView } from '$lib/reportView';
	import Dateline from './Dateline.svelte';
	import Byline from './Byline.svelte';
	import Tags from './Tags.svelte';
	import { hasFancyIntro } from '$lib/fancyIntro';
	import { truncateHtml } from '$lib/truncateHtml';

	let { post }: { post: InnovatorPost } = $props();
	let element = $state<HTMLArticleElement | null>(null);

	const stripHtml = (html: string) =>
		html
			.replace(/<[^>]*>/g, '')
			.replace(/\s+/g, ' ')
			.trim();
	// Build the snippet from the full content (not WP's tag-stripped excerpt) so
	// links and embeds in the opening text survive.
	const snippet = $derived(truncateHtml(post.content));
	const getFeaturedImageAlt = (p: InnovatorPost) => {
		if (p.featuredImageAlt) return p.featuredImageAlt;
		const title = stripHtml(p.title);
		return title ? `Featured image for ${title}` : 'Featured image';
	};
	const shouldShowFeaturedImage = (p: InnovatorPost) =>
		Boolean(p.featuredImage && !p.contentHasFeaturedImage);
	const snippetHasFeaturedVideo = (p: InnovatorPost) => {
		if (!p.featuredVideo) return false;
		return snippet.html.includes(p.featuredVideo);
	};
	const shouldShowFeaturedVideo = (p: InnovatorPost) =>
		Boolean(p.featuredVideo && !snippetHasFeaturedVideo(p));

	// Report view when user clicks within the snippet
	function handleClick() {
		reportView(post.id);
	}
</script>

<article class="snippet" bind:this={element} onclick={handleClick}>
	<h3><a href={post.relativeLink}>{@html post.title}</a></h3>
	<div class="meta">
		<div class="details">
			<Dateline {post} />
			<Byline {post} />
		</div>
		<Tags {post} />
	</div>
	<div class:page={!snippet.truncated} class:content={!snippet.truncated} class:excerpt={snippet.truncated} class:fancy-intro={!snippet.truncated && hasFancyIntro(post.content)}>
		{#if shouldShowFeaturedVideo(post)}
			<div class="featured-video-container">
				<iframe
					src={post.featuredVideo}
					title="YouTube video player"
					frameborder="0"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowfullscreen
				></iframe>
			</div>
		{:else if shouldShowFeaturedImage(post)}
			<div class="featured-image-container">
				<a href={post.relativeLink}>
					<img src={post.featuredImage} alt={getFeaturedImageAlt(post)} />
				</a>
			</div>
		{/if}
		{@html snippet.html}
	</div>
	{#if snippet.truncated}
		<div class="read-more">
			<a href={post.relativeLink}>Read More</a>
		</div>
	{/if}
</article>

<style>
	article {
		padding: 1rem;
		margin-bottom: 1.5rem;
		border-bottom: 1px solid var(--color-border, #d9dce4);
		background-color: var(--color-surface);
	}
	h3 a {
		text-decoration: none;
		color: inherit;
	}
	/* 	iframe,
	article :global(iframe),
	img,
	article :global(img) {
		max-width: 100%;
		width: min(400px, 100%);
	} */
	iframe,
	video,
	:global(video, iframe) {
		aspect-ratio: 16 / 9;
		height: auto;
	}
	.featured-image-container {
		text-align: center;
	}
	.read-more {
		font-style: italic;
		text-align: right;
		font-family: var(--font-sans, 'Work Sans', sans-serif);
		color: var(--link-color, #1949b1);
	}
	h3 {
		margin-bottom: 0;
	}
	.meta {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.5rem;
		font-family: var(--font-sans, 'Work Sans', sans-serif);
		font-size: 0.85rem;
		color: var(--meta-text, #3c3f52);
	}
	.meta .details {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
		align-items: baseline;
	}
</style>
