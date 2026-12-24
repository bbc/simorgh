---
name: pr-description-generator
description: Generates a PR description for a simorgh PR following project standards, extracting info from commits and branch metadata. Use this when you need to write or update a PR description.
---

# Skill: Generate PR Description

## Purpose
Automatically generates a well-formatted PR description for simorgh following the project's standard template. Extracts the JIRA ticket, pulls commit messages as code changes, and structures everything with Summary, Code changes, Testing, and Useful Links sections.

## When to Use
Use this skill when:
- You've opened a new PR and need to populate the description
- You want to regenerate a description based on current commits
- You need a starting point that follows simorgh's PR template format

## How It Works
The skill:
1. Fetches the PR from GitHub API using the PR number
2. Extracts the JIRA ticket (e.g., `WS-2916`) from the PR title or branch name
3. Pulls all commit messages from the PR and formats them as code changes
4. Generates a description using simorgh's standard template with:
   - JIRA ticket reference
   - Summary section (from PR title)
   - Code changes section (from commit messages)
   - Empty Testing section (for you to fill in)
   - Standard useful links

## Steps
1. Call the `generate-pr-description` tool with:
   - `pr_number`: The GitHub PR number (required)
   - `repo`: Repository in `owner/repo` format (optional, defaults to `bbc/simorgh`)
2. Review the generated description
3. Update the Testing section with your actual testing approach
4. Add any additional context or links as needed

## Example
```
Call: generate-pr-description with pr_number: 14260
Output: 
Resolves JIRA: WS-2916

Summary
======
Enable Toucan fake fullscreen support on iOS...

Code changes
======
- Enable Toucan fake fullscreen handling on iOS
- Fix iOS fake fullscreen closing immediately...

Testing
======
[Fill in testing approach here]
```

## Checklist
Before considering the PR description complete:
- [ ] JIRA ticket is correctly identified
- [ ] Summary clearly describes what the PR does
- [ ] All code changes are listed (review commits if missing any)
- [ ] Testing section is filled in with actual testing approach
- [ ] Useful links are relevant to the changes
