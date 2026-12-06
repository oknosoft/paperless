/**
 * Допсвойства по табчасти параметров
 *
 * @module Params
 *
 * Created by Evgeniy Malyarov on 24.12.2018.
 */

import React from 'react';
import {TableRow, TableCell} from './TableRow';

export default function Params(props) {

  const {ox: {params, constructions}, cnstr, vcnstr, filter} = props;
  const res = [];

  if(cnstr) {
    const prow = constructions.find({cnstr, kind: 0});
    if(prow && !prow.furn.empty() && (!vcnstr || vcnstr !== prow.parent)) {
      res.push({
        param: $p.cch.properties.predefined('direction'),
        value: prow.direction,
      });
    }
  }

  const pmap = new Map();
  params.find_rows({cnstr, inset: $p.utils.blank.guid}, (row) => {
    const {param, hide} = row;
    if(param && !hide) {
      if(filter) {
        filter(row) && pmap.set(param, row);
      }
      else {
        param.include_to_description && pmap.set(param, row);
      }
    }
  });
  if(!cnstr && vcnstr) {
    params.find_rows({cnstr: vcnstr, inset: $p.utils.blank.guid}, (row) => {
      const {param, hide} = row;
      if(param && !hide) {
        if(filter) {
          filter(row) && pmap.set(param, row);
        }
        else {
          param.include_to_description && pmap.set(param, row);
        }
      }
    });
  }
  for(const [param, row] of pmap) {
    res.push(row);
  }

  return res
    .sort((a, b) => a.param.sorting_field - b.param.sorting_field)
    .map(({param, value}) => <TableRow key={param.ref}>
      <TableCell component="th" scope="row">{param.name}</TableCell>
      <TableCell>{value ? value.toString() : ''}</TableCell>
    </TableRow>);
}
