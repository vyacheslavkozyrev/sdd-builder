import { useId, useState } from 'react';
import { Box, Button, TextField, Typography, useTheme } from '@mui/material';
import type { pipeline as core } from '@sddbuilder/core';
import { addFlowRuleTag, removeFlowRuleTag } from './fields.js';
import type { Pipeline, Rule, RowResult } from './fields.js';
import { addAgentRuleTag, removeAgentRuleTag } from './blockAgentFields.js';
import { agentAt } from './blockFields.js';
import { addPipelineRuleTag, removePipelineRuleTag } from './pipelineFields.js';
import { getRowEditorStyles } from './rowEditorStyles.js';
import {
  flowOf,
  Refusal,
  describedBy,
  type ListTarget,
  type TargetListProps,
  type RowKey,
  type RowRefusal,
} from './rowShared.js';

// The rule tag list editor of the builder panels (F-11 AC-026; F-12 AC-027; F-16 AC-030). The shared targets,
// props and refusal display are in rowShared.tsx.

type RuleTagValue = core.RuleTag;

// The text a rule dropdown shows for a rule id (F-16 AC-030): the rule's title, or "Rule N" for its position when the
// title is blank. The id is the option's value only, never its text. A saved id that is no longer a rule shows as
// a missing rule.
function ruleOptionText(rules: readonly Rule[], ruleId: string): string {
  const position = rules.findIndex((rule) => rule.id === ruleId);
  const rule = rules[position];
  if (rule === undefined) return 'Missing rule';
  return rule.title.trim() === '' ? `Rule ${position + 1}` : rule.title;
}

function tagsOf(pipelineState: Pipeline, target: ListTarget): readonly RuleTagValue[] {
  switch (target.kind) {
    case 'pipeline':
      return pipelineState.ruleTags ?? [];
    case 'flow':
      return flowOf(pipelineState, target.flowId).ruleTags ?? [];
    case 'agent':
      return agentAt(pipelineState, target.flowId, target.blockId).agent.ruleTags ?? [];
  }
}

function addRuleTagTo(pipelineState: Pipeline, rules: readonly Rule[], target: ListTarget, ruleId: string): RowResult {
  switch (target.kind) {
    case 'pipeline':
      return addPipelineRuleTag(pipelineState, rules, ruleId);
    case 'flow':
      return addFlowRuleTag(pipelineState, rules, target.flowId, ruleId);
    case 'agent':
      return addAgentRuleTag(pipelineState, rules, target.flowId, target.blockId, ruleId);
  }
}

function removeRuleTagAt(pipelineState: Pipeline, target: ListTarget, position: number): Pipeline {
  switch (target.kind) {
    case 'pipeline':
      return removePipelineRuleTag(pipelineState, position);
    case 'flow':
      return removeFlowRuleTag(pipelineState, target.flowId, position);
    case 'agent':
      return removeAgentRuleTag(pipelineState, target.flowId, target.blockId, position);
  }
}

// The rule tag list (F-11 AC-026): a title with + in it, then one row per tag, each a dropdown of the rules of
// the Technical details step, with a minus. The + opens a row with an empty dropdown; choosing a rule adds it.
// Choosing another rule in a saved row adds the new tag first and then removes the old one, so a refused tag
// keeps the saved row. The parser refuses a tag that names no rule, or one the list already has.
export function RuleTagRows({ target, pipelineState, rules, onChange }: TargetListProps) {
  const styles = getRowEditorStyles(useTheme());
  const idBase = useId();
  const [pending, setPending] = useState(false);
  const [refusal, setRefusal] = useState<RowRefusal | undefined>(undefined);
  const tags = tagsOf(pipelineState, target);
  const ruleIds = rules.map((rule) => rule.id);

  // The dropdown's options: the rules, and a saved tag that is no longer one of them, so it still shows.
  function optionsFor(current: string | undefined): readonly string[] {
    return current === undefined || ruleIds.includes(current) ? ruleIds : [...ruleIds, current];
  }

  function accept(result: RowResult, row: RowKey): boolean {
    if (result.ok) {
      onChange(result.pipeline);
      setRefusal(undefined);
      return true;
    }
    setRefusal({ row, reason: result.reason });
    return false;
  }

  function choose(row: RowKey, ruleId: string) {
    if (ruleId === '') return;
    if (row === 'new') {
      if (accept(addRuleTagTo(pipelineState, rules, target, ruleId), 'new')) setPending(false);
      return;
    }
    const added = addRuleTagTo(pipelineState, rules, target, ruleId);
    if (!added.ok) {
      setRefusal({ row, reason: added.reason });
      return;
    }
    // The new tag is appended, so the saved tag keeps its position until it is removed.
    onChange(removeRuleTagAt(added.pipeline, target, row));
    setRefusal(undefined);
  }

  return (
    <Box sx={styles.list}>
      <Box sx={styles.titleRow}>
        <Typography component="p" sx={styles.title}>
          Rule tags
        </Typography>
        <Button
          variant="outlined"
          aria-label="Add rule tag"
          onClick={() => {
            setRefusal(undefined);
            setPending(true);
          }}
          sx={styles.addButton}
        >
          +
        </Button>
      </Box>

      {tags.map((tag, position) => {
        const shownRefusal = refusal !== undefined && refusal.row === position;
        return (
          <Box key={position} role="group" aria-label={`Rule tag ${position + 1}`} sx={styles.row}>
            <Box sx={styles.rowLine}>
              <TextField
                select
                value={tag.ruleId}
                onChange={(event) => {
                  choose(position, event.target.value);
                }}
                sx={styles.select}
                slotProps={{
                  select: { native: true },
                  htmlInput: {
                    'aria-label': `Rule tag ${position + 1} rule`,
                    'aria-describedby': describedBy(shownRefusal, `${idBase}-rule-tag-${position + 1}-refusal`),
                  },
                }}
              >
                {optionsFor(tag.ruleId).map((ruleId) => (
                  <option key={ruleId} value={ruleId}>
                    {ruleOptionText(rules, ruleId)}
                  </option>
                ))}
              </TextField>
              <Button
                variant="outlined"
                aria-label={`Remove rule tag ${position + 1}`}
                onClick={() => {
                  onChange(removeRuleTagAt(pipelineState, target, position));
                  setRefusal(undefined);
                }}
                sx={styles.minusButton}
              >
                −
              </Button>
            </Box>
            {shownRefusal ? (
              <Refusal id={`${idBase}-rule-tag-${position + 1}-refusal`} reason={refusal.reason} />
            ) : null}
          </Box>
        );
      })}

      {pending ? (
        <Box role="group" aria-label="New rule tag" sx={styles.row}>
          <Box sx={styles.rowLine}>
            <TextField
              select
              value=""
              onChange={(event) => {
                choose('new', event.target.value);
              }}
              sx={styles.select}
              slotProps={{ select: { native: true }, htmlInput: { 'aria-label': 'New rule tag rule' } }}
            >
              <option value="" />
              {ruleIds.map((ruleId) => (
                <option key={ruleId} value={ruleId}>
                  {ruleOptionText(rules, ruleId)}
                </option>
              ))}
            </TextField>
            <Button
              variant="outlined"
              aria-label="Cancel new rule tag"
              onClick={() => {
                setPending(false);
                setRefusal(undefined);
              }}
              sx={styles.minusButton}
            >
              −
            </Button>
          </Box>
          {refusal !== undefined && refusal.row === 'new' ? (
            <Refusal id={`${idBase}-rule-tag-new-refusal`} reason={refusal.reason} />
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}
