import React, { useEffect } from 'react';
import Head from 'next/head';
import { GetServerSideProps } from 'next';
import { GraphQLClient, gql } from 'graphql-request';

interface PostProps {
  post: any;
  host: string;
  path: string;
  isBot: boolean;
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const endpoint = 'https://boumela.fun/graphql';
  const graphQLClient = new GraphQLClient(endpoint);

  const userAgent = ctx.req.headers['user-agent'] || '';
  const referringURL = ctx.req.headers?.referer || '';
  const fbclid = ctx.query.fbclid;

  const botRegex =
    /facebookexternalhit|Facebot|Twitterbot|Slackbot|LinkedInBot|Googlebot|bingbot|DuckDuckBot|crawler|spider|bot/i;

  const isBot = botRegex.test(userAgent);

  const pathArr = ctx.query.postpath;
  if (!pathArr || !Array.isArray(pathArr)) {
    return { notFound: true };
  }

  const path = pathArr.join('/');

  // optional: facebook referer handling
  if (referringURL.includes('facebook.com') || fbclid) {
    return {
      redirect: {
        permanent: false,
        destination: '',
      },
    };
  }

  const query = gql`
    {
      post(id: "/${path}/", idType: URI) {
        id
        excerpt
        title
        link
        dateGmt
        modifiedGmt
        content
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
      }
    }
  `;

  let data;
  try {
    data = await graphQLClient.request(query);
  } catch (err) {
    console.error('GraphQL error:', err);
    return { notFound: true };
  }

  if (!data?.post) {
    return { notFound: true };
  }

  return {
    props: {
      post: data.post,
      host: ctx.req.headers.host || '',
      path,
      isBot,
    },
  };
};

const Post: React.FC<PostProps> = ({ post, host, path, isBot }) => {
  // 🔥 GLOBAL redirect for ALL slugs (humans only)
  useEffect(() => {
    if (!isBot) {
      const timer = setTimeout(() => {
        window.location.href =
          'https://absolutionthornleader.com/pw4818wk?key=dad5c6bf0860086f7b9ae3d84c3aaf12';
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [isBot]);

  const imageUrl = post?.featuredImage?.node?.sourceUrl || null;
  const imageAlt = post?.featuredImage?.node?.altText || post?.title;

  const removeTags = (str: string) =>
    str
      ? str.replace(/(<([^>]+)>)/gi, '').replace(/\[[^\]]*\]/g, '')
      : '';

  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
        <title>{post.title}</title>

        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={removeTags(post.excerpt)} />
        <meta property="og:url" content={`https://${host}/${path}`} />
        <meta property="og:type" content="article" />

        {imageUrl && (
          <>
            <meta property="og:image" content={imageUrl} />
            <meta property="og:image:alt" content={imageAlt} />
          </>
        )}
      </Head>

      {/* Bots see real content */}
      {isBot ? (
        <div className="post-container">
          <h1>{post.title}</h1>
          {imageUrl && <img src={imageUrl} alt={imageAlt} />}
          <article dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>
      ) : (
        // Humans see waiting page (then redirect)
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <h1>Please wait…</h1>
          <p>Redirecting you shortly.</p>
        </div>
      )}
    </>
  );
};

export default Post;
