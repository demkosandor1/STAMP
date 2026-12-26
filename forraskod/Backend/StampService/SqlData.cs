using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text;

namespace StampService;

//----
public partial class SqlMain : ControllerBase
{
  public class NamedQueryRequest
  {
    public string QueryKey { get; set; } = string.Empty;
    public List<SqlParamItem> Parameters { get; set; } = [];
  }
  // -----{
  public class QueryDefinition
  {
    public string Sql { get; set; } = string.Empty;
    public int MinRank { get; set; } 
  }
  // ---------
  public class SqlParamItem
  {
    public string Name { get; set; } = string.Empty;
    public object? Value { get; set; }
    // ------
  }
}