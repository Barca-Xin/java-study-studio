import {J} from './kit.js'
import {connect} from '../next/db.js'
export const tableData='sql.executeUpdate("CREATE TABLE data (ID INT PRIMARY KEY, COUNTER INT NOT NULL)");'
export const fillData=tableData+'\nsql.executeUpdate("INSERT INTO data (ID, COUNTER) VALUES (1, 7), (2, 11)");'
export function db(body,seed=fillData,members=''){
  const code=[seed,body].filter(Boolean).join('\n').split('\n').map(l=>l?'    '+l:l).join('\n')
  return J('try (Connection conn = '+connect+';\n     Statement sql = conn.createStatement()) {\n'+code+'\n}',members,'','checked')
}