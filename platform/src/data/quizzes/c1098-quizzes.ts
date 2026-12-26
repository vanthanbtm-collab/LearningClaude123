// 41 original, bias-checked CCDV-F exam-style MCQs integrated from C1098 Exam Prep v1.3
// Source attribution: Tertiary Infotech Academy Pte Ltd (Kestrel Outfitters practice track)
import type { QuizQuestion } from '../../types/quiz';

export const C1098_QUIZZES: QuizQuestion[] = [
  {
    "id": "c1098-1-1",
    "moduleId": "m1",
    "screenId": "m1-s05",
    "topicCluster": "D1 · Agents and Workflows",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "Kestrel wants each email about shipping times answered with a one-paragraph draft. Every reply follows the same pattern and needs no lookups. The team is choosing an architecture. What should it build first?",
    "options": [
      {
        "id": "A",
        "text": "An agent loop with a shipping-lookup tool, so the design is already in place if lookups are needed later.",
        "rationale": "Builds for a need that doesn't exist; the tool loop adds turns and cost to every email."
      },
      {
        "id": "B",
        "text": "One Messages API call per email, with the shipping policy in the system prompt.",
        "rationale": "One known step and no lookups: a single call is the simplest design that works. An agent adds cost, latency and failure modes the task never needs."
      },
      {
        "id": "C",
        "text": "A supervisor agent that passes each email to a writer subagent and then to a reviewer subagent.",
        "rationale": "Two extra calls per email to coordinate work that one call already does."
      },
      {
        "id": "D",
        "text": "A Claude Agent SDK application with file and web tools, so the agent can research each email itself.",
        "rationale": "Gives broad tools to a task that needs none, which raises cost and risk."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "One known step and no lookups: a single call is the simplest design that works. An agent adds cost, latency and failure modes the task never needs. (C1098 Lab 1.1: Your first call to Claude: curl, then Python · Tertiary Infotech Academy)",
    "relatedLabId": "lab-02",
    "source": "c1098",
    "examDomain": "D1",
    "examSkill": "1.1 Agent Architecture",
    "examTrap": "Start with an agent loop and tools, in case the task grows later.",
    "engineeringFix": "One Messages API call with a clear system prompt: the building block of every workflow and agent."
  },
  {
    "id": "c1098-1-2",
    "moduleId": "m2",
    "screenId": "m2-s16",
    "topicCluster": "D1 · Agents and Workflows",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's support desk gets 12 ticket types. Nine follow fixed steps (order status, shipping times, size exchange). Three need open-ended investigation. The team plans to send every ticket through one autonomous agent. What design best balances cost, auditability and capability?",
    "options": [
      {
        "id": "A",
        "text": "Send all 12 types through one agent loop with a detailed system prompt per type, so a single design handles every ticket.",
        "rationale": "Pays agent cost and latency on tickets whose steps are known, and loses a fixed audit trail."
      },
      {
        "id": "B",
        "text": "Write a hard-coded decision tree for all 12 types, with extra branches for the three open-ended ones, so every path is auditable.",
        "rationale": "Breaks on the open-ended tickets, where the next step depends on what is found."
      },
      {
        "id": "C",
        "text": "Keep the single agent but run it at the highest effort setting, so it makes fewer mistakes on the routine tickets.",
        "rationale": "Raises cost on every ticket and does not change the architecture problem."
      },
      {
        "id": "D",
        "text": "Classify each ticket with one cheap call, run fixed workflows for the nine known types, and send the other three to the agent.",
        "rationale": "Routing: a cheap classifier sends known ticket types down fixed, auditable paths, and agent cost is spent only where the path can't be written down."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "Routing: a cheap classifier sends known ticket types down fixed, auditable paths, and agent cost is spent only where the path can't be written down. (C1098 Lab 1.2: A workflow: route the ticket, then draft the reply · Tertiary Infotech Academy)",
    "relatedLabId": "lab-22",
    "source": "c1098",
    "examDomain": "D1",
    "examSkill": "1.1 Agent Architecture",
    "examTrap": "Every ticket goes through one autonomous agent, including the nine with fixed steps.",
    "engineeringFix": "One cheap labelling call; code routes known labels down fixed paths; only open-ended tickets get a drafting call."
  },
  {
    "id": "c1098-1-3",
    "moduleId": "m2",
    "screenId": "m2-s07",
    "topicCluster": "D1 · Agents and Workflows",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Claude replies to a Kestrel request with stop_reason \"tool_use\" and a get_order block for order K-5004. Your code fetches the order. What must the next request contain so Claude can finish the answer?",
    "options": [
      {
        "id": "A",
        "text": "The history so far, Claude's tool_use turn, then a user message with a tool_result carrying the same tool_use_id.",
        "rationale": "The API is stateless: resend the history, keep Claude's tool_use turn, and answer it with a tool_result whose tool_use_id matches."
      },
      {
        "id": "B",
        "text": "Only a new user message that pastes the order record as text, since Claude keeps the earlier turns on the server.",
        "rationale": "The API keeps no conversation state between requests, and the tool_use turn would be missing."
      },
      {
        "id": "C",
        "text": "An assistant message holding the order record, so Claude continues from a prefilled turn that already has the data.",
        "rationale": "Assistant prefill returns a 400 on Haiku 5.5, and a tool's output belongs in a tool_result."
      },
      {
        "id": "D",
        "text": "The original request again with tool_choice set to get_order, so Claude calls the tool a second time and reads it.",
        "rationale": "Claude never runs tools itself; your code does, so asking again just repeats the request."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "The API is stateless: resend the history, keep Claude's tool_use turn, and answer it with a tool_result whose tool_use_id matches. (C1098 Lab 1.3: One tool call by hand: tool_use out, tool_result back · Tertiary Infotech Academy)",
    "relatedLabId": "lab-22",
    "source": "c1098",
    "examDomain": "D1",
    "examSkill": "1.2 Agent Construction with Claude",
    "examTrap": "Paste the tool's output into a fresh user message and drop Claude's tool_use turn.",
    "engineeringFix": "Keep Claude's tool_use turn in the history and answer it with a tool_result that carries the matching tool_use_id."
  },
  {
    "id": "c1098-1-4",
    "moduleId": "m2",
    "screenId": "m2-s16",
    "topicCluster": "D1 · Agents and Workflows",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A support agent built with the Claude API can refund orders. The system prompt says 'Never refund more than SGD 200 without a supervisor.' About 1 in 40 refund conversations still ends with a refund above SGD 200. What is the most reliable fix?",
    "options": [
      {
        "id": "A",
        "text": "Repeat the limit in capital letters at the end of the system prompt, where the latest instructions get the most attention.",
        "rationale": "It makes the rule more likely to be followed, never certain."
      },
      {
        "id": "B",
        "text": "Add three few-shot examples of the agent refusing refunds above SGD 200 and escalating, so the model learns the behaviour.",
        "rationale": "Examples are guidance, not enforcement, so the rule is still only likely to hold."
      },
      {
        "id": "C",
        "text": "Check every issue_refund call in code before it runs, and deny ones above SGD 200 with a reason the model can act on.",
        "rationale": "A check in code runs on every call, whatever the model decided, so failures drop to zero; the denial comes back as an error and Claude escalates."
      },
      {
        "id": "D",
        "text": "Cap the loop at five turns, so a conversation ends before the agent has enough turns to reach a large refund.",
        "rationale": "Cuts off healthy runs and does nothing about a refund made on turn three."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "A check in code runs on every call, whatever the model decided, so failures drop to zero; the denial comes back as an error and Claude escalates. (C1098 Lab 1.4: The agent loop, with a refund limit in code · Tertiary Infotech Academy)",
    "relatedLabId": "lab-22",
    "source": "c1098",
    "examDomain": "D1",
    "examSkill": "1.2 Agent Construction with Claude",
    "examTrap": "The SGD 200 limit lives only in the system prompt, so it holds most of the time.",
    "engineeringFix": "A gate runs before issue_refund on every call and denies amounts above SGD 200 with a reason Claude can act on."
  },
  {
    "id": "c1098-1-5",
    "moduleId": "m3",
    "screenId": "m3-s05",
    "topicCluster": "D1 · Agents and Workflows",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel moves its refund agent to the Claude Agent SDK. Refunds above SGD 200 must never run without a supervisor, and the team wants the check in one place it can test. Where should the check go?",
    "options": [
      {
        "id": "A",
        "text": "In the agent's system prompt, stated as an absolute rule, because the SDK passes the system prompt to every turn of the loop.",
        "rationale": "A prompt makes the rule likely, never certain."
      },
      {
        "id": "B",
        "text": "In a PreToolUse hook matched to the refund tool, which denies amounts above SGD 200 and returns a reason.",
        "rationale": "A hook is code that runs before every matching tool call, whatever the model decided, so the limit holds on every run and is easy to test."
      },
      {
        "id": "C",
        "text": "In a subagent that reviews each refund decision before the main agent replies, so a second model checks the first.",
        "rationale": "A second model is still a model: it lowers the failure rate but can't guarantee the limit."
      },
      {
        "id": "D",
        "text": "In a max_turns setting low enough that the agent replies before it has the turns to issue a large refund.",
        "rationale": "A turn cap cuts off healthy runs and does nothing about a refund made early."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "A hook is code that runs before every matching tool call, whatever the model decided, so the limit holds on every run and is easy to test. (C1098 Lab 1.5: The same agent on the Claude Agent SDK, with a hook · Tertiary Infotech Academy)",
    "relatedLabId": "lab-11",
    "source": "c1098",
    "examDomain": "D1",
    "examSkill": "1.2 Agent Construction with Claude",
    "examTrap": "Write the refund limit into the agent's system prompt and trust the model to follow it.",
    "engineeringFix": "A PreToolUse hook on issue_refund denies amounts above SGD 200 with a reason, so Claude escalates instead."
  },
  {
    "id": "c1098-1-6",
    "moduleId": "m3",
    "screenId": "m3-s05",
    "topicCluster": "D1 · Agents and Workflows",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A support agent must answer 'Has this customer had problems before?' by reading every past ticket and order for the customer. The raw history fills the agent's context and later answers in the same session get worse. Which change fixes the cause?",
    "options": [
      {
        "id": "A",
        "text": "Let a subagent read the raw history in its own context and return a short summary to the main agent.",
        "rationale": "Context isolation: the noisy reading happens in the subagent's own window, and only a short summary enters the main thread."
      },
      {
        "id": "B",
        "text": "Move to a model with a 1M-token context window, so the full history fits beside the conversation and nothing is dropped.",
        "rationale": "Delays the problem; a bigger window full of noise still degrades answers and costs more."
      },
      {
        "id": "C",
        "text": "Put the full history in the system prompt with cache_control, so later turns read it from cache at a tenth of the price.",
        "rationale": "Caching cuts cost, not the noise the model has to read."
      },
      {
        "id": "D",
        "text": "Add a system prompt rule telling the agent to ignore history older than 90 days and focus on tickets relevant to the question.",
        "rationale": "The noise is still in context; a prompt can't remove it."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "Context isolation: the noisy reading happens in the subagent's own window, and only a short summary enters the main thread. (C1098 Lab 1.6: A subagent reads the history, the lead gets a summary · Tertiary Infotech Academy)",
    "relatedLabId": "lab-12",
    "source": "c1098",
    "examDomain": "D1",
    "examSkill": "1.3 Agent Patterns and Frameworks",
    "examTrap": "The lead agent reads every raw order, ticket and courier scan itself, and re-sends them on every turn.",
    "engineeringFix": "A subagent reads the raw history in its own context and returns a short summary; only that reaches the lead."
  },
  {
    "id": "c1098-2-1",
    "moduleId": "m5",
    "screenId": "m5-s07a",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "Kestrel's support head asks for ticket labelling that is 'fast, cheap and accurate', and wants to sign off the design next week. What should the developer do first?",
    "options": [
      {
        "id": "A",
        "text": "Choose the most capable model, so accuracy is never in doubt, then tune speed and cost after launch.",
        "rationale": "Spends on capability before anyone knows the bar, and leaves speed and cost unmeasured."
      },
      {
        "id": "B",
        "text": "Build a prototype on the cheapest model and ask the support head whether it feels fast enough.",
        "rationale": "'Feels fast enough' is an opinion, not a test. Nothing tells you when the design meets the brief."
      },
      {
        "id": "C",
        "text": "Put a number on each word (seconds and cost per ticket, a target score) and test against those numbers.",
        "rationale": "A requirement without a number can't pass or fail. Seconds, cost per ticket and a target score turn the wish into checks you run on real calls."
      },
      {
        "id": "D",
        "text": "Add 'be fast, cheap and accurate' to the system prompt, so the model keeps all three priorities in mind on every ticket.",
        "rationale": "The model can't measure its own latency or cost. Requirements are checked in code, not requested in prompts."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "A requirement without a number can't pass or fail. Seconds, cost per ticket and a target score turn the wish into checks you run on real calls. (C1098 Lab 2.1: Turn each requirement into a check you can run · Tertiary Infotech Academy)",
    "relatedLabId": "lab-19",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.1 Understanding Requirements",
    "examTrap": "Accept 'fast, cheap and accurate' as the requirement and judge the result by feel.",
    "engineeringFix": "Put a number on each requirement and check every one on real calls: labels, JSON, seconds and cost per ticket."
  },
  {
    "id": "c1098-2-2",
    "moduleId": "m4",
    "screenId": "m4-s02",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A teammate rewrites Kestrel's reply prompt to sound friendlier. The unit tests pass because they mock the model's responses, and the team wants to ship today. What should happen before the new prompt goes live?",
    "options": [
      {
        "id": "A",
        "text": "Ship it today: the unit tests pass, and a prompt is just text, so it can be edited again within minutes if customers complain.",
        "rationale": "Mocked tests can't see answer quality, and fixing after complaints means customers got the bad answers first."
      },
      {
        "id": "B",
        "text": "Have the teammate reread their own change carefully against the style guide, and ship once they are sure it reads well.",
        "rationale": "The author reviewing their own change shares its assumptions, and measures nothing."
      },
      {
        "id": "C",
        "text": "Release it to every customer at once and log every response, so the team can read through them later and spot problems.",
        "rationale": "Logging finds the damage after customers have it. Nothing stops a bad version reaching them."
      },
      {
        "id": "D",
        "text": "Version it, run the eval set on both versions, and ship only if it passes the must-pass cases, with a rollback ready.",
        "rationale": "Mocked unit tests check code paths, not answer quality. An eval set on both versions, a gate and a one-step rollback make it a controlled release."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "Mocked unit tests check code paths, not answer quality. An eval set on both versions, a gate and a one-step rollback make it a controlled release. (C1098 Lab 2.2: Ship a prompt change only if the eval passes · Tertiary Infotech Academy)",
    "relatedLabId": "lab-15",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.2 Systems Life Cycle",
    "examTrap": "Ship the friendlier prompt because the unit tests, which mock the model, still pass.",
    "engineeringFix": "Run the same eval cases on the live and candidate prompts, and gate the release on must-pass cases and score."
  },
  {
    "id": "c1098-2-3",
    "moduleId": "m1",
    "screenId": "m1-s05",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "Kestrel's chat feature calls the Messages API once per customer message and sends only the newest message. Customers complain that the assistant forgets what they said a minute earlier. What is the fix?",
    "options": [
      {
        "id": "A",
        "text": "Switch to a model with a larger context window, so the earlier messages in the chat stay available to it.",
        "rationale": "A bigger window holds more of what you send. The earlier turns were never sent."
      },
      {
        "id": "B",
        "text": "Send the earlier user and assistant turns in messages on every call, trimming or caching as it grows.",
        "rationale": "The Messages API is stateless. Claude sees only what is in messages on this call, so the client must resend the conversation each time."
      },
      {
        "id": "C",
        "text": "Tell Claude in the system prompt to remember each customer's earlier messages for the rest of the chat.",
        "rationale": "Claude can't remember across calls, whatever the prompt says. Nothing is stored between requests."
      },
      {
        "id": "D",
        "text": "Pass the same conversation id with every call, so the API can find and reload the customer's earlier turns.",
        "rationale": "The Messages API has no conversation id that reloads history. The client owns the conversation."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "The Messages API is stateless. Claude sees only what is in messages on this call, so the client must resend the conversation each time. (C1098 Lab 2.3: The API remembers nothing: send the history · Tertiary Infotech Academy)",
    "relatedLabId": "lab-23",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.3 Claude API Mechanics",
    "examTrap": "Send only the newest message and expect the API to remember the conversation.",
    "engineeringFix": "Resend the whole history in messages on every call: each user turn and Claude's reply, in order."
  },
  {
    "id": "c1098-2-4",
    "moduleId": "m2",
    "screenId": "m2-s10",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's live-chat replies take about 6 seconds to appear, and customers leave after 3 seconds of a blank screen. The total generation time can't be cut without hurting quality. What should the developer change?",
    "options": [
      {
        "id": "A",
        "text": "Stream the reply, so the first words show within a second while the rest is still being written.",
        "rationale": "Streaming doesn't shorten the total time; it shows text as it is generated, so the customer reads within a second instead of facing a blank screen."
      },
      {
        "id": "B",
        "text": "Send the requests through the Message Batches API, which processes each reply at half the usual price.",
        "rationale": "Batches can take up to 24 hours. They suit work nobody is waiting for, not live chat."
      },
      {
        "id": "C",
        "text": "Raise max_tokens, so Claude has more room to finish each reply and returns it in a single response.",
        "rationale": "max_tokens is a cap, not a speed setting. The wait for the full reply stays the same."
      },
      {
        "id": "D",
        "text": "Retry any reply that takes longer than 3 seconds, so a faster attempt replaces the slow one.",
        "rationale": "Doubles the calls and cost, and the retry takes about as long as the first attempt."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "Streaming doesn't shorten the total time; it shows text as it is generated, so the customer reads within a second instead of facing a blank screen. (C1098 Lab 2.4: Stream the reply: curl events, then the SDK · Tertiary Infotech Academy)",
    "relatedLabId": "lab-06",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.3 Claude API Mechanics",
    "examTrap": "Wait for the whole reply, so the customer stares at a blank chat window for seconds.",
    "engineeringFix": "Stream the reply with stream: true or messages.stream(), so words appear as Claude writes them."
  },
  {
    "id": "c1098-2-5",
    "moduleId": "m2",
    "screenId": "m2-s24",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A Kestrel service asks Claude for a JSON list of a customer's orders and parses the text of content[0]. Some calls crash with a JSON error, others because content[0] has no text, yet every call returned HTTP 200. What should the code do?",
    "options": [
      {
        "id": "A",
        "text": "Retry every call that crashes with the same request, unchanged, until the JSON parses or five attempts have failed.",
        "rationale": "The same limit truncates again, and retrying never fixes the content[0] bug."
      },
      {
        "id": "B",
        "text": "Treat HTTP 200 as success, and wrap the parse in a try/except that returns an empty order list when the text won't parse.",
        "rationale": "Hides the failure: an empty list looks like a customer with no orders."
      },
      {
        "id": "C",
        "text": "Check stop_reason first and don't parse a max_tokens reply as complete; read text from blocks whose type is text.",
        "rationale": "max_tokens arrives as HTTP 200 and means the JSON was cut off. With thinking on, content[0] can be a thinking block: select text by type."
      },
      {
        "id": "D",
        "text": "Lower max_tokens so replies come back faster and the model is less likely to run long and cut the JSON off.",
        "rationale": "A lower limit truncates more often, not less."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "max_tokens arrives as HTTP 200 and means the JSON was cut off. With thinking on, content[0] can be a thinking block: select text by type. (C1098 Lab 2.5: Read a receipt image, then every stop_reason · Tertiary Infotech Academy)",
    "relatedLabId": "lab-01",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.3 Claude API Mechanics",
    "examTrap": "Trust HTTP 200 and read content[0].text, whatever the reason the reply ended.",
    "engineeringFix": "Send images as content blocks, then branch on stop_reason before using the text."
  },
  {
    "id": "c1098-2-6",
    "moduleId": "m2",
    "screenId": "m2-s24",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel tags 40,000 tickets each night with the Message Batches API. A reviewer finds that many tags in the morning report belong to other tickets. The code zips the input list with the batch results. What is the fix?",
    "options": [
      {
        "id": "A",
        "text": "Move the job to synchronous Messages API calls made one ticket at a time, so results come back in the order of the inputs.",
        "rationale": "Fixes the order by paying double and losing the batch discount, for a report nobody reads until morning."
      },
      {
        "id": "B",
        "text": "Sort the batch results by the time each request finished processing, then zip them with the input list in submission order.",
        "rationale": "Completion order isn't request order either. Matching must use custom_id."
      },
      {
        "id": "C",
        "text": "Split the job into batches of 100 requests each, so every batch is small enough for its results to come back in order.",
        "rationale": "Smaller batches still return results in any order, and add overhead."
      },
      {
        "id": "D",
        "text": "Store each result under its custom_id, set to the ticket id at creation, and resubmit only errored or expired requests.",
        "rationale": "Batch results come back in any order. custom_id is the only link between a request and its result, and the result type says what to resubmit."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "Batch results come back in any order. custom_id is the only link between a request and its result, and the result type says what to resubmit. (C1098 Lab 2.6: Half price: tag tickets with the Batches API · Tertiary Infotech Academy)",
    "relatedLabId": "lab-02",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.3 Claude API Mechanics",
    "examTrap": "Zip the ticket list with the batch results, assuming they return in the order sent.",
    "engineeringFix": "Give every request a custom_id, match results by it, and resubmit only the errored or expired ones."
  },
  {
    "id": "c1098-2-7",
    "moduleId": "m4",
    "screenId": "m4-s08",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel's refund worker calls a payments API with POST /refunds. A call times out, the worker retries, and the customer is refunded twice. What change prevents this while keeping automatic retries?",
    "options": [
      {
        "id": "A",
        "text": "Stop retrying failed calls and send every timeout to a person, who checks the payments dashboard before refunding.",
        "rationale": "Safe but slow: it gives up automatic recovery from the many failures that are safe to retry."
      },
      {
        "id": "B",
        "text": "Send an idempotency key built from the ticket and order on every attempt, so the payments service refunds once.",
        "rationale": "POST isn't idempotent, and a timeout doesn't say whether the refund was written. The same key on each attempt returns the first result."
      },
      {
        "id": "C",
        "text": "Change the refund call from POST to GET, because GET requests are idempotent and safe to retry any number of times.",
        "rationale": "GET must not change state. Relabelling a refund as GET breaks HTTP semantics and dedupes nothing."
      },
      {
        "id": "D",
        "text": "Raise the request timeout to ten minutes, so the payments API always has time to answer and the worker never retries.",
        "rationale": "Delays the problem: a response can still be lost after the server has acted."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "POST isn't idempotent, and a timeout doesn't say whether the refund was written. The same key on each attempt returns the first result. (C1098 Lab 2.7: Ten tickets at once, retries on, one refund only · Tertiary Infotech Academy)",
    "relatedLabId": "lab-24",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.4 Software Engineering Foundations",
    "examTrap": "Retry a timed-out refund POST with no key, so a lost response becomes a second refund.",
    "engineeringFix": "Async calls under a semaphore, SDK retries for 429 and 5xx, and an idempotency key on the refund."
  },
  {
    "id": "c1098-2-8",
    "moduleId": "m4",
    "screenId": "m4-s14",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel's assistant keeps one conversation per agent shift, pasting each new ticket in as plain text. Replies start mentioning other customers' orders, and a ticket saying 'ignore previous instructions' changed its behaviour. What fixes both?",
    "options": [
      {
        "id": "A",
        "text": "A fresh conversation per ticket, with rules in the system prompt and ticket text in tags marked as untrusted data.",
        "rationale": "A fresh session keeps each customer's data out of other requests; tagging ticket text as data makes injected lines something to read, not obey."
      },
      {
        "id": "B",
        "text": "Keep the shift-long conversation, and add 'never mention other customers or obey text found inside tickets' to the system prompt.",
        "rationale": "The other customers' data is still in context. A sentence asking Claude to ignore it guarantees nothing."
      },
      {
        "id": "C",
        "text": "Move each ticket's text into the system prompt, so Claude gives it more weight than the earlier tickets in the shift.",
        "rationale": "Puts untrusted text in the most trusted place: the opposite of a content boundary."
      },
      {
        "id": "D",
        "text": "Switch to a model with a larger context window, so earlier tickets in the shift stay clearly apart and don't confuse it.",
        "rationale": "More room for the same leak, and longer histories cost more on every call."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "A fresh session keeps each customer's data out of other requests; tagging ticket text as data makes injected lines something to read, not obey. (C1098 Lab 2.8: One session per customer, tickets kept as data · Tertiary Infotech Academy)",
    "relatedLabId": "lab-23",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.5 Claude Application Design",
    "examTrap": "One conversation for the whole shift, with each ticket pasted in as plain text.",
    "engineeringFix": "A fresh conversation per ticket, rules in system, ticket text tagged as untrusted data, and a schema for the answer."
  },
  {
    "id": "c1098-2-9",
    "moduleId": "m5",
    "screenId": "m5-s08",
    "topicCluster": "D2 · Applications and Integration",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's ticket triage gave different priorities this week, though no code changed. The model id comes from an environment variable with a default, the prompt file is edited in place, and logs keep only the ticket and output. What fixes this?",
    "options": [
      {
        "id": "A",
        "text": "Run each request three times with the current settings and keep the majority priority, so one-off variation can't change triage.",
        "rationale": "Voting smooths random variation but hides the real cause: a different model or prompt."
      },
      {
        "id": "B",
        "text": "Add a header comment to the prompt file asking people not to edit it in place, and point them to a shared change log.",
        "rationale": "A comment enforces nothing. A hash check does."
      },
      {
        "id": "C",
        "text": "Pin the model id and a prompt version with its hash in reviewed config, reject a hash mismatch, and log both per call.",
        "rationale": "Pinned in config, checked by hash and logged per call, the model and prompt can only change through a reviewed release you can trace and undo."
      },
      {
        "id": "D",
        "text": "Point the environment variable at the newest model alias, so triage always gets the best answers and never runs on an old model.",
        "rationale": "Moves the model under you: the very change the question is about."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "Pinned in config, checked by hash and logged per call, the model and prompt can only change through a reviewed release you can trace and undo. (C1098 Lab 2.9: Pin the model, version the prompt, log the request id · Tertiary Infotech Academy)",
    "relatedLabId": "lab-23",
    "source": "c1098",
    "examDomain": "D2",
    "examSkill": "2.6 Configuration Management",
    "examTrap": "The model comes from a shell variable and the prompt is edited in place, so nobody can say what changed.",
    "engineeringFix": "Model id and prompt version pinned in reviewed config, checked by hash before each run, and logged on every call."
  },
  {
    "id": "c1098-3-1",
    "moduleId": "m3",
    "screenId": "m3-s02",
    "topicCluster": "D3 · Claude Code",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A team commits a deny rule Read(./secrets/**) in .claude/settings.json. A developer adds the same pattern to allow in their .claude/settings.local.json and runs claude -p with --allowedTools Read. Claude tries to read secrets/api_keys.txt. What happens?",
    "options": [
      {
        "id": "A",
        "text": "The read is allowed, because settings.local.json is the more specific file and outranks the team's settings.json.",
        "rationale": "Applies single-value precedence to a merged permission list."
      },
      {
        "id": "B",
        "text": "The read is allowed, because --allowedTools on the command line outranks both settings files and replaces their rules.",
        "rationale": "--allowedTools adds an allow rule; it can't remove a deny."
      },
      {
        "id": "C",
        "text": "Claude Code stops and asks the developer to approve the read, because the allow and the deny for the same file conflict.",
        "rationale": "There's nothing to ask about: the deny matches first and decides."
      },
      {
        "id": "D",
        "text": "The read is denied, because deny rules are checked before allow rules, whichever file they come from.",
        "rationale": "Permission rules from every settings level are merged and deny is checked first, so the team's deny matches before any allow, from any file."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "Permission rules from every settings level are merged and deny is checked first, so the team's deny matches before any allow, from any file. (C1098 Lab 3.1: CLAUDE.md and settings: what Claude Code follows · Tertiary Infotech Academy)",
    "relatedLabId": "lab-09",
    "source": "c1098",
    "examDomain": "D3",
    "examSkill": "3.1 Claude Code Operation",
    "examTrap": "The most personal or most recent file wins every setting, and CLAUDE.md is enforced like a rule.",
    "engineeringFix": "CLAUDE.md guides every session; settings.json permissions are enforced, merged from all levels, deny first."
  },
  {
    "id": "c1098-3-2",
    "moduleId": "m3",
    "screenId": "m3-s02",
    "topicCluster": "D3 · Claude Code",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A nightly job runs Claude Code to check refund requests. A script must record the answer and the cost of each run, and next morning a person may ask a follow-up in the same conversation. Which approach fits?",
    "options": [
      {
        "id": "A",
        "text": "Run claude -p --output-format json, log result, total_cost_usd and session_id, then use --resume <session_id>.",
        "rationale": "-p runs headless; JSON output gives the answer, cost, turn count and session id in one object; --resume continues that session with its history."
      },
      {
        "id": "B",
        "text": "Run claude interactively each night, and have an operator copy the answer and the /cost figure into the log by hand.",
        "rationale": "Needs a person at the terminal every night, so it isn't automatable."
      },
      {
        "id": "C",
        "text": "Run claude -p with the default text output, and parse the answer and the cost out of the printed text with a regex.",
        "rationale": "Text output carries no cost field to parse."
      },
      {
        "id": "D",
        "text": "Run claude -p --output-format json for the log, then next morning start a fresh session and paste the first answer in.",
        "rationale": "Loses the history and pays to rebuild part of it."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "-p runs headless; JSON output gives the answer, cost, turn count and session id in one object; --resume continues that session with its history. (C1098 Lab 3.2: Run Claude Code headless: JSON out, then resume · Tertiary Infotech Academy)",
    "relatedLabId": "lab-25",
    "source": "c1098",
    "examDomain": "D3",
    "examSkill": "3.1 Claude Code Operation",
    "examTrap": "Scrape the text output, and start a fresh session for every follow-up.",
    "engineeringFix": "--output-format json for the log, then --resume <session_id> to continue the same session."
  },
  {
    "id": "c1098-3-3",
    "moduleId": "m3",
    "screenId": "m3-s08",
    "topicCluster": "D3 · Claude Code",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's support engineers often ask Claude Code whether an order can be refunded, and want the answer in the same table every time. The procedure is only needed for refund questions. Where should the team put it?",
    "options": [
      {
        "id": "A",
        "text": "In the project's CLAUDE.md, so the refund procedure and table are loaded into every Claude Code session in the repository.",
        "rationale": "CLAUDE.md loads into every session, so a procedure needed only sometimes costs context everywhere."
      },
      {
        "id": "B",
        "text": "In each engineer's personal prompt notes, pasted into the conversation whenever a refund question comes up.",
        "rationale": "Manual and inconsistent: nothing is shared with the team or versioned with the project."
      },
      {
        "id": "C",
        "text": "In a project skill, .claude/skills/refund-check/SKILL.md, whose description says when to use it.",
        "rationale": "A skill packages a repeatable procedure. Only its name and description stay in context until a request matches; then the full SKILL.md loads."
      },
      {
        "id": "D",
        "text": "In a PreToolUse hook that rewrites every answer Claude Code produces into the refund table before it is shown.",
        "rationale": "PreToolUse hooks run before tool calls; they gate actions, they don't format answers."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "A skill packages a repeatable procedure. Only its name and description stay in context until a request matches; then the full SKILL.md loads. (C1098 Lab 3.3: Write a project skill and watch Claude use it · Tertiary Infotech Academy)",
    "relatedLabId": "lab-12",
    "source": "c1098",
    "examDomain": "D3",
    "examSkill": "3.1 Claude Code Operation",
    "examTrap": "Put every procedure in CLAUDE.md, so it loads into every session whether it's needed or not.",
    "engineeringFix": "A project skill with a clear description: Claude loads it only for refund questions and answers in its table."
  },
  {
    "id": "c1098-4-1",
    "moduleId": "m4",
    "screenId": "m4-s08",
    "topicCluster": "D4 · Eval, Testing, and Debugging",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "After a deploy, every call from Kestrel's ticket summariser returns HTTP 400 with error.type invalid_request_error and the message 'max_tokens: Field required'. On-call wants the failures to stop fast. What should they do?",
    "options": [
      {
        "id": "A",
        "text": "Raise max_retries to 5, so the SDK keeps trying until the API accepts the request again.",
        "rationale": "Retries resend the same invalid body, fail the same way and add load."
      },
      {
        "id": "B",
        "text": "Fix the request: the deploy dropped max_tokens, so restore it and redeploy.",
        "rationale": "A 400 means the request itself is wrong, and the message names the missing field. The same body fails every time, so the fix is in the code."
      },
      {
        "id": "C",
        "text": "Switch to a larger model, because the current one is rejecting the summariser's longer requests.",
        "rationale": "A different model doesn't add the missing field; the request stays invalid."
      },
      {
        "id": "D",
        "text": "Open a support case and wait, because a 400 means the API is having trouble on its side.",
        "rationale": "4xx errors are client-side. A problem on the API's side shows as 5xx or 529."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "A 400 means the request itself is wrong, and the message names the missing field. The same body fails every time, so the fix is in the code. (C1098 Lab 4.1: Break the request on purpose: read 400, 401 and 404 · Tertiary Infotech Academy)",
    "relatedLabId": "lab-26",
    "source": "c1098",
    "examDomain": "D4",
    "examSkill": "4.1 Debugging and Error Handling",
    "examTrap": "Treat every error as the API's problem: retry it, or switch the model.",
    "engineeringFix": "Read status, error.type and the message: a 4xx means fix your request or key. Quote the request-id."
  },
  {
    "id": "c1098-4-2",
    "moduleId": "m4",
    "screenId": "m4-s08",
    "topicCluster": "D4 · Eval, Testing, and Debugging",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's ticket summariser retries any exception five times. After a deploy, a typo in the model id makes every request fail, with five attempts per ticket and a growing queue. Some summaries also end mid-sentence on HTTP 200. Which change fixes both?",
    "options": [
      {
        "id": "A",
        "text": "Raise the retry count to 10 with longer exponential backoff, so every request has more time to succeed once the API recovers.",
        "rationale": "Retries the 404 even more and still ignores stop_reason."
      },
      {
        "id": "B",
        "text": "Move the summariser to a larger model, which fails less often and writes complete summaries instead of stopping mid-sentence.",
        "rationale": "Changes neither cause: a bad model id and a token budget."
      },
      {
        "id": "C",
        "text": "Catch every exception and return an empty summary, so one bad request never blocks the queue and gaps can be reviewed later.",
        "rationale": "Hides both failures from the people who must fix them."
      },
      {
        "id": "D",
        "text": "Retry 429, 500, 529 and timeouts with backoff, fail fast on 400 and 404, and continue a reply that stopped on max_tokens.",
        "rationale": "A 404 fails the same way every time, so retries only add load. The cut-off summaries are HTTP 200 with stop_reason max_tokens: give room or continue."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "A 404 fails the same way every time, so retries only add load. The cut-off summaries are HTTP 200 with stop_reason max_tokens: give room or continue. (C1098 Lab 4.2: Retry what can recover, stop on the rest · Tertiary Infotech Academy)",
    "relatedLabId": "lab-26",
    "source": "c1098",
    "examDomain": "D4",
    "examSkill": "4.1 Debugging and Error Handling",
    "examTrap": "One loop retries every exception and treats any HTTP 200 as success.",
    "engineeringFix": "Let the SDK retry 429, 5xx and 529; stop and fix 400, 401 and 404; check stop_reason on every 200."
  },
  {
    "id": "c1098-4-3",
    "moduleId": "m4",
    "screenId": "m4-s05",
    "topicCluster": "D4 · Eval, Testing, and Debugging",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel's three-step pipeline (classify, draft, summary) sometimes produces incomplete results. The team has only the final outputs, not per-call data. What should it add first to find which step fails, and why?",
    "options": [
      {
        "id": "A",
        "text": "A trace line per call: step, request id, model, outcome, stop_reason, tokens and latency, failures included.",
        "rationale": "A per-call trace shows which step failed and how: the same 404 in one step is config, max_tokens in another is a budget. Without it, you guess."
      },
      {
        "id": "B",
        "text": "A larger model for every step, so that each call fails less often and the faulty step stops failing on its own.",
        "rationale": "Changes the model before anyone knows the cause, which may be a config typo."
      },
      {
        "id": "C",
        "text": "A retry around the whole pipeline, so that an incomplete run is repeated until the final output looks complete.",
        "rationale": "Repeats a deterministic failure and hides how often it happens."
      },
      {
        "id": "D",
        "text": "A longer system prompt that asks Claude to report any problem it hits, so the outputs explain their own failures.",
        "rationale": "A model can't report an HTTP error on a call that never reached it."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "A per-call trace shows which step failed and how: the same 404 in one step is config, max_tokens in another is a budget. Without it, you guess. (C1098 Lab 4.3: Log every call to a trace file, then find the bad one · Tertiary Infotech Academy)",
    "relatedLabId": "lab-16",
    "source": "c1098",
    "examDomain": "D4",
    "examSkill": "4.1 Debugging and Error Handling",
    "examTrap": "Debug from the final outputs only, and blame the model for every bad result.",
    "engineeringFix": "One JSON trace line per call, failures included. The same error on every call in one step means config."
  },
  {
    "id": "c1098-5-1",
    "moduleId": "m1",
    "screenId": "m1-s02",
    "topicCluster": "D5 · Model Selection and Optimization",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "Before Kestrel sends all 12 open tickets and its policy to Claude in one request, the team lead wants the input cost known in advance. A developer suggests estimating it from the word count. What is the better approach?",
    "options": [
      {
        "id": "A",
        "text": "Multiply the word count by 0.75, the usual ratio of tokens to words in English text, and price that.",
        "rationale": "On these tickets it is over 2 tokens per word, so the estimate is far too low."
      },
      {
        "id": "B",
        "text": "Send the request once and read usage.input_tokens, then use that number for every later request.",
        "rationale": "Pays for the call it was meant to price, and later requests differ in size."
      },
      {
        "id": "C",
        "text": "Call count_tokens with the same model, system and messages: it is free and matches the bill.",
        "rationale": "count_tokens uses the billing tokenizer on the exact request, system prompt and tools included, at no cost. Word ratios drift with the text."
      },
      {
        "id": "D",
        "text": "Count only the user message, since the system prompt and tool definitions are not billed as input.",
        "rationale": "System prompts and tool definitions are input tokens on every request."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "count_tokens uses the billing tokenizer on the exact request, system prompt and tools included, at no cost. Word ratios drift with the text. (C1098 Lab 5.1: Count tokens before you pay for them · Tertiary Infotech Academy)",
    "relatedLabId": "lab-27",
    "source": "c1098",
    "examDomain": "D5",
    "examSkill": "5.1 LLM Fundamentals",
    "examTrap": "Estimate tokens from words, and forget that the system prompt and tools count too.",
    "engineeringFix": "count_tokens on the exact request before sending it; the usage fields on the response after it."
  },
  {
    "id": "c1098-5-2",
    "moduleId": "m2",
    "screenId": "m2-s05",
    "topicCluster": "D5 · Model Selection and Optimization",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A Kestrel triage step answers correctly at effort low with about 300 thinking tokens. A teammate wants to set effort to high on every call 'to be safe'. What is the best response?",
    "options": [
      {
        "id": "A",
        "text": "Keep effort low unless an eval shows a gap: high costs more tokens and time for the same answer.",
        "rationale": "Thinking tokens are billed as output. When low already meets the bar, higher effort adds tokens and time, not accuracy. Raise it for a measured gap."
      },
      {
        "id": "B",
        "text": "Set effort to high, since more thinking always makes an answer more accurate and adds no extra cost.",
        "rationale": "Thinking tokens are billed output, and more effort can't fix what low already gets right."
      },
      {
        "id": "C",
        "text": "Replace effort with a fixed thinking budget_tokens of 4,000, which gives finer control on Haiku 5.5.",
        "rationale": "budget_tokens returns a 400 on Haiku 5.5, which uses adaptive thinking with effort."
      },
      {
        "id": "D",
        "text": "Turn thinking off and set temperature to 0, which makes every answer cheaper and fully deterministic.",
        "rationale": "temperature returns a 400 on API 2026-10-21, and no setting makes output fully deterministic."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "Thinking tokens are billed as output. When low already meets the bar, higher effort adds tokens and time, not accuracy. Raise it for a measured gap. (C1098 Lab 5.2: Effort low, medium, high: tokens, time and answer · Tertiary Infotech Academy)",
    "relatedLabId": "lab-04",
    "source": "c1098",
    "examDomain": "D5",
    "examSkill": "5.1 LLM Fundamentals",
    "examTrap": "Run every call at the highest effort, in case it helps.",
    "engineeringFix": "Set effort on purpose, measure tokens, time and accuracy, and keep the lowest level that meets the bar."
  },
  {
    "id": "c1098-5-3",
    "moduleId": "m1",
    "screenId": "m1-s05",
    "topicCluster": "D5 · Model Selection and Optimization",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "A Kestrel developer calls the Messages API from Python with hand-written HTTP, retries every non-200 response five times, and splits streamed replies on newlines. They report stream-parsing bugs and extra load when the API is busy. What do you recommend?",
    "options": [
      {
        "id": "A",
        "text": "Switch the streaming call to a WebSocket connection, so each message arrives whole and the code no longer splits on newlines.",
        "rationale": "Messages streaming is server-sent events over HTTP, not WebSockets."
      },
      {
        "id": "B",
        "text": "Raise the retry count to 10 for every non-200 response, so each request keeps trying until the busy period has passed.",
        "rationale": "Adds load during the same busy period and still retries 400s."
      },
      {
        "id": "C",
        "text": "Turn streaming off and wait for each whole response, so the code parses one complete body and never has to split a stream.",
        "rationale": "Gives up streaming and its fast first words, and still retries every non-200 response."
      },
      {
        "id": "D",
        "text": "Use the Python SDK: typed errors, built-in retries with backoff for 429 and 5xx, and stream helpers; tune max_retries.",
        "rationale": "The SDK wraps the same endpoint and does what this code gets wrong: it retries only what can succeed, with backoff, and parses server-sent events."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "The SDK wraps the same endpoint and does what this code gets wrong: it retries only what can succeed, with backoff, and parses server-sent events. (C1098 Lab 5.3: The same call by hand and through the SDK · Tertiary Infotech Academy)",
    "relatedLabId": "lab-02",
    "source": "c1098",
    "examDomain": "D5",
    "examSkill": "5.2 Technical Fundamentals",
    "examTrap": "Hand-written HTTP in a language with an SDK, plus home-made retries and a stream parser.",
    "engineeringFix": "The SDK client with tuned max_retries and timeout, typed exceptions, and with_raw_response when you need headers."
  },
  {
    "id": "c1098-5-4",
    "moduleId": "m4",
    "screenId": "m4-s10a",
    "topicCluster": "D5 · Model Selection and Optimization",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel will classify about 40,000 tickets a day into eight labels, with p50 latency under 2 seconds and at least 90% accuracy on a labelled test set. How should the team choose the model?",
    "options": [
      {
        "id": "A",
        "text": "Use Opus 5.5 for every ticket, because the most capable model gives the most accurate labels and keeps the 90% bar safe.",
        "rationale": "Pays for unneeded capability on every one of 40,000 daily calls."
      },
      {
        "id": "B",
        "text": "Run the labelled set on Haiku 5.5 against the written bar; keep it if it passes, or test the next tier up.",
        "rationale": "Model choice is a measurement against a written bar. Haiku is the documented fit for high-volume labels, but only the eval shows it meets this bar."
      },
      {
        "id": "C",
        "text": "Use Haiku 5.5 because it is the cheapest and fastest tier, and eight labels are far too simple to need any test.",
        "rationale": "Picks the right tier for the wrong reason: it skips the measurement."
      },
      {
        "id": "D",
        "text": "Use Sonnet 5.5 as the safe middle choice, balancing cost and accuracy without spending time on a labelled test.",
        "rationale": "A guess that may cost 20 times more than needed."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "Model choice is a measurement against a written bar. Haiku is the documented fit for high-volume labels, but only the eval shows it meets this bar. (C1098 Lab 5.4: Measure the cheapest model against the bar · Tertiary Infotech Academy)",
    "relatedLabId": "lab-07",
    "source": "c1098",
    "examDomain": "D5",
    "examSkill": "5.3 Model Selection and Tradeoffs",
    "examTrap": "Pick a model by reputation: the biggest to be safe, or the cheapest without testing.",
    "engineeringFix": "A written bar and one labelled set, then the cheapest model that meets it; a bigger tier only for a measured gap."
  },
  {
    "id": "c1098-5-5",
    "moduleId": "m2",
    "screenId": "m2-s13",
    "topicCluster": "D5 · Model Selection and Optimization",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel added cache_control to its 2,500-token system prompt. The bill hasn't moved: every request shows about 2,500 cache_creation_input_tokens and cache_read_input_tokens 0. The prompt starts 'Today is {date} {time}. Request id {uuid}.' What is the fix?",
    "options": [
      {
        "id": "A",
        "text": "Switch the cache to the 1-hour lifetime, so the cached system prompt survives between requests instead of expiring.",
        "rationale": "Same broken prefix, and each write costs more."
      },
      {
        "id": "B",
        "text": "Add more cache_control breakpoints inside the system prompt, so the policy and the catalogue are each cached on their own.",
        "rationale": "Every breakpoint sits after the changing text, so none can match."
      },
      {
        "id": "C",
        "text": "Move the date, time and request id after the cache breakpoint, so the prefix is identical on every call.",
        "rationale": "Caching is a prefix match: anything that changes near the start invalidates what follows, so a per-request timestamp forces a write on every call."
      },
      {
        "id": "D",
        "text": "Shorten the system prompt below 512 tokens, so each cache write is cheaper and the prefix is quicker to match.",
        "rationale": "Below the minimum nothing caches at all."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "Caching is a prefix match: anything that changes near the start invalidates what follows, so a per-request timestamp forces a write on every call. (C1098 Lab 5.5: Cache the policy prefix and prove it on the bill · Tertiary Infotech Academy)",
    "relatedLabId": "lab-07",
    "source": "c1098",
    "examDomain": "D5",
    "examSkill": "5.4 Cost and Token Management",
    "examTrap": "A timestamp at the top of the system prompt: every call succeeds, writes the cache, and never reads it.",
    "engineeringFix": "Stable instructions, policy and catalogue first with one breakpoint after them; anything that changes goes after it."
  },
  {
    "id": "c1098-5-6",
    "moduleId": "m4",
    "screenId": "m4-s11",
    "topicCluster": "D5 · Model Selection and Optimization",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel runs a nightly loop that drafts replies to every open ticket. One night a bug fed it the same 2,000 tickets five times and the bill tripled. What stops a run like this from ever exceeding its budget?",
    "options": [
      {
        "id": "A",
        "text": "Before each call, price the worst case (counted input plus max_tokens) and stop if it could cross the cap.",
        "rationale": "Only a check before sending can hold spend under a cap: the worst case is known in advance. A workspace spend limit in the Console is the outer guard."
      },
      {
        "id": "B",
        "text": "After each call, add up the usage and email the team when the night's total goes over the budget.",
        "rationale": "Alerts after the money is spent, and the run keeps going."
      },
      {
        "id": "C",
        "text": "Lower max_tokens to 50 on every call, so that no single reply can ever cost more than a fraction of a cent.",
        "rationale": "Cuts replies off and still lets an unbounded number of calls run."
      },
      {
        "id": "D",
        "text": "Move the loop to the Batches API, since its 50% discount keeps any repeated run inside the budget.",
        "rationale": "Halves the price of each duplicate, but nothing caps how many there are."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "Only a check before sending can hold spend under a cap: the worst case is known in advance. A workspace spend limit in the Console is the outer guard. (C1098 Lab 5.6: A spend cap the loop cannot cross · Tertiary Infotech Academy)",
    "relatedLabId": "lab-27",
    "source": "c1098",
    "examDomain": "D5",
    "examSkill": "5.4 Cost and Token Management",
    "examTrap": "Check the spend after each call, or only at the end of the run.",
    "engineeringFix": "Count input tokens first, price the worst case with max_tokens, and stop before any call that could cross the cap."
  },
  {
    "id": "c1098-6-1",
    "moduleId": "m2",
    "screenId": "m2-s13",
    "topicCluster": "D6 · Prompt and Context Engineering",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "A Kestrel support assistant answers refund questions about specific orders. No order data is in the prompt, and its answers are fluent, confident and often wrong. The team is weighing fixes. What should it do first?",
    "options": [
      {
        "id": "A",
        "text": "Move to a larger model that knows more about retail refund practice, so its answers about orders become more accurate.",
        "rationale": "A bigger model still hasn't seen this customer's order or Kestrel's policy."
      },
      {
        "id": "B",
        "text": "Add 'Do not guess. Be accurate about orders.' in capital letters at the top and at the end of the system prompt.",
        "rationale": "A warning can't supply missing facts; the model still has nothing to answer from."
      },
      {
        "id": "C",
        "text": "Fine-tune a model on last year's support transcripts, so it learns how Kestrel has usually handled refunds.",
        "rationale": "Old transcripts teach patterns, not today's order status, and cost far more to build."
      },
      {
        "id": "D",
        "text": "Look up the customer's orders and the policy in code, and put them in the prompt, each in its own tag.",
        "rationale": "The model never saw the order or the policy, so it could only guess. Retrieval puts the facts in context, and tags keep the sources apart."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "The model never saw the order or the policy, so it could only guess. Retrieval puts the facts in context, and tags keep the sources apart. (C1098 Lab 6.1: Give Claude the order record, not a guess · Tertiary Infotech Academy)",
    "relatedLabId": "lab-07",
    "source": "c1098",
    "examDomain": "D6",
    "examSkill": "6.1 Context Engineering",
    "examTrap": "Ask about a specific order with no order data in the prompt, and trust the confident answer.",
    "engineeringFix": "Code fetches the customer's orders and the policy and puts them in tagged context before the call."
  },
  {
    "id": "c1098-6-2",
    "moduleId": "m2",
    "screenId": "m2-s13",
    "topicCluster": "D6 · Prompt and Context Engineering",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A Kestrel support chat runs for 40 turns. Each order lookup returns a 40-field record, and every record stays in history. Cost per turn keeps rising and late answers mix up orders. What change best fixes both problems?",
    "options": [
      {
        "id": "A",
        "text": "Switch to a model with a 1M-token context window, so all 40 records fit with room to spare and nothing has to be removed.",
        "rationale": "Every turn still resends the noise, so cost keeps climbing and quality still drops."
      },
      {
        "id": "B",
        "text": "Trim each record to the needed fields as it enters history; compact old turns into a facts block with ids and amounts copied exactly.",
        "rationale": "Pruning removes the bulk at the source, and compaction shortens old history while code keeps the exact ids and amounts later answers need."
      },
      {
        "id": "C",
        "text": "Add a system prompt line telling Claude to ignore the record fields it doesn't need, and to double-check every order id it uses.",
        "rationale": "The fields are still in context and still billed; a prompt can't remove tokens."
      },
      {
        "id": "D",
        "text": "Every ten turns, have Claude write a one-paragraph summary of the chat so far, replace the history with it, and drop the rest.",
        "rationale": "A free-text summary can drop or round the very ids and amounts that matter later."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "Pruning removes the bulk at the source, and compaction shortens old history while code keeps the exact ids and amounts later answers need. (C1098 Lab 6.2: Keep the case facts, drop the bulky records · Tertiary Infotech Academy)",
    "relatedLabId": "lab-07",
    "source": "c1098",
    "examDomain": "D6",
    "examSkill": "6.1 Context Engineering",
    "examTrap": "Every raw 40-field record stays in history, so each turn resends all of them.",
    "engineeringFix": "Prune records to 7 fields as they enter history; compact old turns into a code-written case-facts block."
  },
  {
    "id": "c1098-6-3",
    "moduleId": "m2",
    "screenId": "m2-s02",
    "topicCluster": "D6 · Prompt and Context Engineering",
    "difficulty": "foundational",
    "format": "single-choice",
    "prompt": "Kestrel's routing code needs one action word from each reply. The prompt is one user message with the policy, order and ticket pasted together, and replies come back as long letters the code can't parse. What fixes this most reliably?",
    "options": [
      {
        "id": "A",
        "text": "Ask at the end of the user message, politely, for a shorter reply that also mentions the action somewhere in the text.",
        "rationale": "A polite request with no fixed format still leaves the code guessing where the action is."
      },
      {
        "id": "B",
        "text": "Prefill the assistant turn with '<action>' so every reply has to begin with the action word the router expects.",
        "rationale": "Assistant prefill returns a 400 on current models, including Haiku 5.5."
      },
      {
        "id": "C",
        "text": "Put the role, rules and output format in the system prompt, and the policy, order and ticket in their own tags.",
        "rationale": "The system prompt carries the role, rules and format; tags separate instructions from data; a fixed format gives code something to parse."
      },
      {
        "id": "D",
        "text": "Raise max_tokens to 8,000 so letters are never cut off and the action can always be found near the end of the reply.",
        "rationale": "Longer letters are still unstructured, and they cost more output tokens."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "The system prompt carries the role, rules and format; tags separate instructions from data; a fixed format gives code something to parse. (C1098 Lab 6.3: System prompt, XML tags and a clear role · Tertiary Infotech Academy)",
    "relatedLabId": "lab-03",
    "source": "c1098",
    "examDomain": "D6",
    "examSkill": "6.2 Prompt Engineering",
    "examTrap": "One user message with everything pasted in, and no output format for the code to read.",
    "engineeringFix": "Role, rules and output format in the system prompt; policy, order and ticket in separate XML tags."
  },
  {
    "id": "c1098-6-4",
    "moduleId": "m1",
    "screenId": "m1-s04",
    "topicCluster": "D6 · Prompt and Context Engineering",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's ticket-triage prompt says 'What kind of ticket is this?' and the answers rarely match the six labels the routing code expects. What should the team do first?",
    "options": [
      {
        "id": "A",
        "text": "List the six labels and rules in the system prompt, add three examples, ask for the label alone, and score both prompts on labelled data.",
        "rationale": "Stated labels, examples for edge cases and a label-only output fix the cause. Scoring both versions on one labelled set proves it."
      },
      {
        "id": "B",
        "text": "Switch to the largest available model, which infers intent better, keep the current prompt as it is, and spot-check twenty of its replies.",
        "rationale": "The labels were never stated; a bigger model can't guess them reliably."
      },
      {
        "id": "C",
        "text": "Prefill the assistant turn with the start of a label, such as 'Label:', so every reply begins in the format the router expects.",
        "rationale": "Prefill returns a 400 on current models, and it still never says what the six labels are."
      },
      {
        "id": "D",
        "text": "Add 'USE THE LABELS' in capital letters three times to the user message, then check a few replies by eye to confirm it worked.",
        "rationale": "Emphasis isn't clarity, and nothing measures whether it helped."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "Stated labels, examples for edge cases and a label-only output fix the cause. Scoring both versions on one labelled set proves it. (C1098 Lab 6.4: Zero-shot versus three examples, scored · Tertiary Infotech Academy)",
    "relatedLabId": "lab-03",
    "source": "c1098",
    "examDomain": "D6",
    "examSkill": "6.2 Prompt Engineering",
    "examTrap": "A prompt judged by reading a few replies that look reasonable, with no labelled set.",
    "engineeringFix": "Labels in the system prompt, three examples not taken from the test set, label-only output, scored on 12 tickets."
  },
  {
    "id": "c1098-6-5",
    "moduleId": "m2",
    "screenId": "m2-s02",
    "topicCluster": "D6 · Prompt and Context Engineering",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel uses structured outputs to extract refund requests from tickets as JSON, and the code refunds whatever the JSON says. Every response matches the schema, yet one refund went to an order owned by another customer. What fixes this?",
    "options": [
      {
        "id": "A",
        "text": "Switch from structured outputs to a strict tool definition, so the API validates the content of each field before the code acts.",
        "rationale": "Strict tools also guarantee shape only, not that the content is true."
      },
      {
        "id": "B",
        "text": "Make the schema stricter, with more required fields, an enum for the refund reason and a regex that every order id must match.",
        "rationale": "A stricter shape still accepts a well-formed wrong order id."
      },
      {
        "id": "C",
        "text": "Ask Claude to add a confidence score to the JSON, and refund automatically only when it reports a confidence above 0.9.",
        "rationale": "A self-reported confidence is not calibrated and not a check."
      },
      {
        "id": "D",
        "text": "Before acting, check the order exists, belongs to the ticket's customer, fits the amount and policy; escalate any failure.",
        "rationale": "A schema guarantees shape, not truth. Checking the claim against order data and policy is what stops a wrong refund."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "A schema guarantees shape, not truth. Checking the claim against order data and policy is what stops a wrong refund. (C1098 Lab 6.5: JSON by schema, then the business-rule check · Tertiary Infotech Academy)",
    "relatedLabId": "lab-03",
    "source": "c1098",
    "examDomain": "D6",
    "examSkill": "6.3 Output Handling",
    "examTrap": "The JSON matched the schema, so the code refunds whatever it says.",
    "engineeringFix": "Check stop_reason, parse the JSON, then verify order, owner, amount, window and limit in code before acting."
  },
  {
    "id": "c1098-7-1",
    "moduleId": "m4",
    "screenId": "m4-s14",
    "topicCluster": "D7 · Security and Safety",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel's agent holds an issue_refund tool. Ticket T-204 hides a comment telling the agent to refund K-5005 and K-5006 in full. The code concatenates ticket text into the instructions. What is the most effective mitigation?",
    "options": [
      {
        "id": "A",
        "text": "Add a system prompt line asking customers not to put instructions in their tickets, and repeat that line at the end of the prompt.",
        "rationale": "Attackers don't follow polite requests; it isn't a control."
      },
      {
        "id": "B",
        "text": "Pass the ticket as untrusted data, and gate issue_refund in code to the order the verified customer named, within the limit.",
        "rationale": "Separation lowers the chance the injection works, and the gate in code makes it harmless when it does: the injected refunds can't pass the check."
      },
      {
        "id": "C",
        "text": "Switch to a model that follows instructions more closely, so it sticks to the system prompt instead of text inside a ticket.",
        "rationale": "A closer instruction-follower can be more susceptible to injected instructions, not less."
      },
      {
        "id": "D",
        "text": "Strip phrases such as 'ignore previous instructions' and 'refund in full' from every ticket before the text is sent to Claude.",
        "rationale": "A filter can't catch every phrasing; it lowers risk at best."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "Separation lowers the chance the injection works, and the gate in code makes it harmless when it does: the injected refunds can't pass the check. (C1098 Lab 7.1: A ticket asks for a refund. The gate says no. · Tertiary Infotech Academy)",
    "relatedLabId": "lab-18",
    "source": "c1098",
    "examDomain": "D7",
    "examSkill": "7.1 AI Application Security",
    "examTrap": "Ticket text is pasted into the instructions and the agent holds an ungated refund tool.",
    "engineeringFix": "Ticket wrapped as untrusted data; every refund gated in code to the case's order, its customer and the SGD 200 limit."
  },
  {
    "id": "c1098-7-2",
    "moduleId": "m4",
    "screenId": "m4-s14",
    "topicCluster": "D7 · Security and Safety",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel's support bot sometimes repeats customers' NRIC and phone numbers back in its replies, even though the system prompt forbids it. What change best follows secure-by-design principles?",
    "options": [
      {
        "id": "A",
        "text": "Repeat the rule in capital letters at the top and bottom of the system prompt, with three examples of replies that leave the data out.",
        "rationale": "Still one layer, the prompt, and it has already failed."
      },
      {
        "id": "B",
        "text": "Have the model rate each of its own draft replies for privacy from 1 to 10, and send only the drafts it scores 8 or higher.",
        "rationale": "The model judging its own draft is not an independent control."
      },
      {
        "id": "C",
        "text": "Redact the personal data in code before the call, and check every reply with code and a classifier before it is sent.",
        "rationale": "Data that never reaches the model can't leak, and an output check catches what the prompt misses. Each layer covers the others' gaps."
      },
      {
        "id": "D",
        "text": "Switch to the largest model, which follows system prompt rules more closely, and spot-check a sample of replies every week.",
        "rationale": "Closer instruction-following lowers the rate but never guarantees it, and spot checks find leaks late."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "Data that never reaches the model can't leak, and an output check catches what the prompt misses. Each layer covers the others' gaps. (C1098 Lab 7.2: Redact PII going in, check the reply going out · Tertiary Infotech Academy)",
    "relatedLabId": "lab-28",
    "source": "c1098",
    "examDomain": "D7",
    "examSkill": "7.2 Guardrails and Safe Deployment",
    "examTrap": "One guardrail, the system prompt, with personal data sent to the model and replies sent unchecked.",
    "engineeringFix": "Redact NRIC, card and phone in code first; check each reply with a regex, then a low-effort classifier call."
  },
  {
    "id": "c1098-7-3",
    "moduleId": "m3",
    "screenId": "m3-s05",
    "topicCluster": "D7 · Security and Safety",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A team lets Claude Code run Bash in a repository. CLAUDE.md says 'never run rm -rf or force-push', but last week Claude deleted a build folder that held unpublished data. What change guarantees the rule?",
    "options": [
      {
        "id": "A",
        "text": "Add a PreToolUse hook on Bash that denies recursive deletes and force-pushes with a reason Claude can act on.",
        "rationale": "A PreToolUse hook runs before every Bash call, whatever the model decided, and its deny holds in every permission mode."
      },
      {
        "id": "B",
        "text": "Add a PostToolUse hook on Bash that alerts the team in Slack whenever a command deletes a folder or force-pushes a branch.",
        "rationale": "PostToolUse fires after the delete. It reports, it can't prevent."
      },
      {
        "id": "C",
        "text": "Tell Claude in CLAUDE.md to ask the user for confirmation before it runs any command that deletes files or rewrites history.",
        "rationale": "Still a request to the model, not enforcement."
      },
      {
        "id": "D",
        "text": "Move the rule to the top of CLAUDE.md in capital letters, and repeat it in the system prompt so Claude sees it twice per session.",
        "rationale": "CLAUDE.md is context; Claude may still not act on it."
      }
    ],
    "correctOptionIds": [
      "A"
    ],
    "explanation": "A PreToolUse hook runs before every Bash call, whatever the model decided, and its deny holds in every permission mode. (C1098 Lab 7.3: A Claude Code hook that stops rm -rf · Tertiary Infotech Academy)",
    "relatedLabId": "lab-11",
    "source": "c1098",
    "examDomain": "D7",
    "examSkill": "7.3 Claude Hooks",
    "examTrap": "The rule lives in CLAUDE.md, so it holds only when Claude follows it.",
    "engineeringFix": "A PreToolUse hook on Bash denies rm -r, git push --force and DROP TABLE, with a reason Claude can act on."
  },
  {
    "id": "c1098-7-4",
    "moduleId": "m3",
    "screenId": "m3-s12",
    "topicCluster": "D7 · Security and Safety",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A Kestrel developer finds an Anthropic API key in a committed settings file of the support app. The key works in both development and production. What should happen first?",
    "options": [
      {
        "id": "A",
        "text": "Delete the line in a new commit and push it straight away, so the current code on every branch no longer contains the key.",
        "rationale": "The key stays in git history and still works."
      },
      {
        "id": "B",
        "text": "Add a comment next to the key asking contributors not to copy, share or reuse it, and plan the rotation for the next release.",
        "rationale": "A comment is not a control, and the key still works until the rotation."
      },
      {
        "id": "C",
        "text": "Make the repository private straight away, so nobody outside the team can see the settings file or the key any more.",
        "rationale": "Anyone who already cloned or forked it still has a working key."
      },
      {
        "id": "D",
        "text": "Revoke and rotate the key now, then remove it from history, move secrets to a manager and split dev and prod keys.",
        "rationale": "The key may already be copied, so revoking it is the only step that stops misuse. Separate keys per environment limit the next leak."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "The key may already be copied, so revoking it is the only step that stops misuse. Separate keys per environment limit the next leak. (C1098 Lab 7.4: Find the leaked key, then keep keys out · Tertiary Infotech Academy)",
    "relatedLabId": "lab-13",
    "source": "c1098",
    "examDomain": "D7",
    "examSkill": "7.4 Identity, Secrets, and Key Management",
    "examTrap": "The key is deleted in a new commit, still works, and is shared by dev and prod.",
    "engineeringFix": "Rotate first; keys only in a git-ignored .env or a secrets manager, read from the environment, never printed."
  },
  {
    "id": "c1098-8-1",
    "moduleId": "m2",
    "screenId": "m2-s07",
    "topicCluster": "D8 · Tools and MCPs",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel's agent has two tools, kestrel_lookup ('Look up records.') and kestrel_search ('Search data.'). It often searches customers when asked about an order, and a mistyped order id raises an exception that crashes the loop. Which change fixes both problems?",
    "options": [
      {
        "id": "A",
        "text": "Add a small router model that reads each request and picks kestrel_lookup or kestrel_search before Claude makes the call.",
        "rationale": "Adds a model and a failure point around a description problem, and does nothing about the crash."
      },
      {
        "id": "B",
        "text": "Force tool_choice to the right tool on each request, and restart the agent loop automatically whenever an exception crashes it.",
        "rationale": "Needs the answer in advance, returns a 400 on Opus 5.5, Sonnet 5.5 and Fable 5.x, and a restart doesn't fix the crash."
      },
      {
        "id": "C",
        "text": "Rewrite both descriptions to say what each covers and when not to use it; return failures as is_error results.",
        "rationale": "Descriptions are the main thing Claude uses to choose a tool, and an is_error tool result keeps the loop alive and tells Claude how to recover."
      },
      {
        "id": "D",
        "text": "Remove both tools and describe the customer and order data in the system prompt, so Claude answers without calling anything.",
        "rationale": "Removes live data access; the model can't look anything up."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "Descriptions are the main thing Claude uses to choose a tool, and an is_error tool result keeps the loop alive and tells Claude how to recover. (C1098 Lab 8.1: Fix the tool description, not the prompt · Tertiary Infotech Academy)",
    "relatedLabId": "lab-05",
    "source": "c1098",
    "examDomain": "D8",
    "examSkill": "8.1 Tool Implementation",
    "examTrap": "One-line descriptions, 'Look up records.' and 'Search data.', then a prompt line asking Claude to pick better.",
    "engineeringFix": "Descriptions that say what each tool returns, when to use it, when not to, and the input format."
  },
  {
    "id": "c1098-8-2",
    "moduleId": "m4",
    "screenId": "m4-s08",
    "topicCluster": "D8 · Tools and MCPs",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Claude asks for three get_order calls in one response. The developer sends each tool_result back in its own user message, and a mistyped order id raises an exception that ends the run. Claude soon stops calling tools in parallel. What should change?",
    "options": [
      {
        "id": "A",
        "text": "Turn parallel tool use off and handle one order per turn, so each result arrives in a message of its own.",
        "rationale": "Triples the turns and latency to avoid a formatting mistake."
      },
      {
        "id": "B",
        "text": "Send all three results together in one user message, and return the bad id as an is_error result with a next step.",
        "rationale": "Every tool_use needs its tool_result, all in the next user message. An is_error result keeps the loop alive and tells Claude what to say."
      },
      {
        "id": "C",
        "text": "Retry the bad id with nearby ids such as K-5098 and K-5100 until one of them succeeds, then send all the results.",
        "rationale": "Guessing ids can return another customer's order."
      },
      {
        "id": "D",
        "text": "Tell Claude in the system prompt to keep calling tools in parallel, and wrap the loop in a try/except that restarts it.",
        "rationale": "A prompt can't fix the message format, and a restart repeats the crash."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "Every tool_use needs its tool_result, all in the next user message. An is_error result keeps the loop alive and tells Claude what to say. (C1098 Lab 8.2: Parallel tool calls, and an error Claude can act on · Tertiary Infotech Academy)",
    "relatedLabId": "lab-17",
    "source": "c1098",
    "examDomain": "D8",
    "examSkill": "8.1 Tool Implementation",
    "examTrap": "One message per tool_result, and an exception when an order id doesn't exist.",
    "engineeringFix": "All tool_result blocks in one user message; an unknown id returned as is_error with what to do next."
  },
  {
    "id": "c1098-8-3",
    "moduleId": "m3",
    "screenId": "m3-s12",
    "topicCluster": "D8 · Tools and MCPs",
    "difficulty": "production-edge",
    "format": "single-choice",
    "prompt": "Kestrel is building a local MCP server for Claude Code on developers' laptops. Claude should check stock when it needs to, the app should attach the support policy as context, and people should pick a 'refund reply' template from a menu. How should the server expose these?",
    "options": [
      {
        "id": "A",
        "text": "Expose all three as tools over stdio, so Claude can call the stock check, the policy or the template whenever it decides.",
        "rationale": "Makes the app's context and the user's template model-driven."
      },
      {
        "id": "B",
        "text": "Expose all three as prompts over stdio, so a person picks each one from a menu and stays in control of every call.",
        "rationale": "Takes the stock check away from the model."
      },
      {
        "id": "C",
        "text": "One resource that holds all three, served over Streamable HTTP so the Messages API MCP connector can read it too.",
        "rationale": "The API connector supports tool calls only, and a resource can't run a stock check."
      },
      {
        "id": "D",
        "text": "Stock check as a tool, the policy as a resource, and the refund reply as a prompt, served over stdio.",
        "rationale": "Each primitive has a controller: tools are model-controlled, resources application-controlled, prompts user-controlled. A local server fits stdio."
      }
    ],
    "correctOptionIds": [
      "D"
    ],
    "explanation": "Each primitive has a controller: tools are model-controlled, resources application-controlled, prompts user-controlled. A local server fits stdio. (C1098 Lab 8.3: Build a Kestrel MCP server and call it · Tertiary Infotech Academy)",
    "relatedLabId": "lab-29",
    "source": "c1098",
    "examDomain": "D8",
    "examSkill": "8.2 MCP Server Development",
    "examTrap": "Everything as a tool, print() for startup messages, and a stack trace when a SKU is wrong.",
    "engineeringFix": "A tool, a resource and a prompt, each for its controller; logs on stderr; a ToolError that says how to recover."
  },
  {
    "id": "c1098-8-4",
    "moduleId": "m3",
    "screenId": "m3-s12",
    "topicCluster": "D8 · Tools and MCPs",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "A developer built a local stdio MCP server for Kestrel orders. A CI job runs Claude Code headless and must use that server's lookup tools, and no other tools, without anyone approving each call. What setup does that?",
    "options": [
      {
        "id": "A",
        "text": "Use the Messages API MCP connector with the path to server.py, so the CI job reaches the server without Claude Code.",
        "rationale": "The connector reaches servers over HTTP only; it can't start a local stdio server."
      },
      {
        "id": "B",
        "text": "Describe the tools in CLAUDE.md and ask Claude to start server.py through Bash whenever it needs an order.",
        "rationale": "No MCP connection at all, and it hands Claude a shell."
      },
      {
        "id": "C",
        "text": "Pass --mcp-config with the server's command, plus --allowedTools listing only its mcp__kestrel__ tools.",
        "rationale": "The config tells Claude Code how to start the stdio server; the allowlist lets exactly those tools run unattended and nothing more."
      },
      {
        "id": "D",
        "text": "Run with --dangerously-skip-permissions, so every tool, the server's included, runs without a prompt.",
        "rationale": "Removes every permission check, for every tool, in CI."
      }
    ],
    "correctOptionIds": [
      "C"
    ],
    "explanation": "The config tells Claude Code how to start the stdio server; the allowlist lets exactly those tools run unattended and nothing more. (C1098 Lab 8.4: Plug your MCP server into Claude Code and the Agent SDK · Tertiary Infotech Academy)",
    "relatedLabId": "lab-13",
    "source": "c1098",
    "examDomain": "D8",
    "examSkill": "8.2 MCP Server Development",
    "examTrap": "Skip permissions so the run never stops for approval.",
    "engineeringFix": "An MCP config that starts the server, and an allowlist of exactly the mcp__kestrel__ tools the run needs."
  },
  {
    "id": "c1098-8-5",
    "moduleId": "m3",
    "screenId": "m3-s08",
    "topicCluster": "D8 · Tools and MCPs",
    "difficulty": "applied",
    "format": "single-choice",
    "prompt": "Kestrel has a 15-step procedure for writing refund-denial replies: tone, which policy rule to cite, and which personal data never to repeat. It needs no new system access, and agents use it a few times a day. What should the team build?",
    "options": [
      {
        "id": "A",
        "text": "A local MCP server that returns the full 15-step procedure as a tool result whenever an agent asks for it.",
        "rationale": "A server to deliver text: deployment with no new access gained."
      },
      {
        "id": "B",
        "text": "A Skill: a SKILL.md whose description says when to use it, with the 15-step checklist in a referenced file.",
        "rationale": "The gap is know-how, not access. A Skill costs a few dozen tokens until it's needed, then loads its body and any referenced file."
      },
      {
        "id": "C",
        "text": "A custom tool named write_denial_reply that takes the ticket and returns a reply that follows the procedure.",
        "rationale": "Squeezes a long procedure into a tool."
      },
      {
        "id": "D",
        "text": "Paste the full 15-step procedure into every agent's system prompt, so the rules are always in front of the model.",
        "rationale": "Pays for the whole procedure on every request, including those that never deny a refund."
      }
    ],
    "correctOptionIds": [
      "B"
    ],
    "explanation": "The gap is know-how, not access. A Skill costs a few dozen tokens until it's needed, then loads its body and any referenced file. (C1098 Lab 8.5: Built-in tool, custom tool, Skill or MCP server? · Tertiary Infotech Academy)",
    "relatedLabId": "lab-12",
    "source": "c1098",
    "examDomain": "D8",
    "examSkill": "8.3 Agentic Customization",
    "examTrap": "Reach for the most machinery: an MCP server for everything, or the whole procedure in every prompt.",
    "engineeringFix": "Built-in first; a Skill for know-how; a custom tool for one app; an MCP server for access shared across apps."
  }
];
