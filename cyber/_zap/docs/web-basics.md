# How web applications work

You cannot judge an alert if you do not know what the scanner is looking at. This page gives you just enough.

## A conversation in two parts

When a shop searches for "apple", the browser sends a [request](glossary.md#http-request-and-response){ .term } and the server sends back a response.

<div class="demo" data-demo="journey">This demo needs JavaScript.</div>

Try these:

1. Which requests never reach the database, and why?
2. Send **Buy −3 books** twice, with and without the check on the server. What is the status code each time?

## Inside a request

The request is only text. This is what it looks like for the shop in this lab:

``` { .http .out .no-copy title="Request" }
GET /rest/products/search?q=apple HTTP/1.1
Host: localhost:3000
```

| Part | Meaning |
| --- | --- |
| `GET` | "Give me something." Another method, `POST`, usually sends something, such as a form. |
| `/rest/products/search` | Which function of the shop you want. This one belongs to its [API](glossary.md#api){ .term }. |
| `q=apple` | A [parameter](glossary.md#parameter){ .term }: input from the user |

The response is text too. Here is part of the real one:

``` { .http .out .no-copy title="Response" }
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Content-Type: application/json; charset=utf-8
```

The number 200 is the [status code](glossary.md#status-code){ .term }. The lines below it are [headers](glossary.md#http-header){ .term }. Some of them, such as `X-Frame-Options`, tell the browser to switch on a protection.

## The one idea to remember

**The user controls the request.** The designer drew a search box, but nobody has to use it. You can type any address, change any parameter, and send it as often as you like.

You saw this with the order for −3 books. So the server cannot assume that input is polite. Everything that arrives has crossed a [trust boundary](glossary.md#trust-boundary){ .term }, from a place the developer does not control to a place they do.

<div class="quiz">
<p>A form checks in the browser that the age is a number. Can the server trust that the age is a number?</p>
<button type="button" data-why="The check runs on the user's side of the trust boundary. The user can skip the form and send any text directly.">Yes, the form already checked it</button>
<button type="button" data-ok data-why="Checks in the browser help honest users. The server must check again, because a request can be sent without the form.">No, the server must check it again</button>
</div>

## Try it after the setup

When the [lab is running](setup.md), look at a real conversation:

1. Open <http://localhost:3000> in your browser and press **F12**. Choose the **Network** tab.
2. Reload the page and click some of the lines that appear.
3. Find the status code and the headers of one response.

How many requests did one page need? Which ones ask for data, and which for pictures?
