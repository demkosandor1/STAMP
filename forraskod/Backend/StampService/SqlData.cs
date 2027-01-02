using Humanizer;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text;

namespace StampService;
//----
public partial class SqlMain : ControllerBase
{
  public class QueryName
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
  

  public static object? ConvertJsonValue(object? value)
  {
    if (value == null) return null;
    if (value is JsonElement element)
    {
      return element.ValueKind switch
      {
        // Ha a szöveg érvényes ISO dátum, valódi DateTime-ként adjuk vissza, különben marad string
        JsonValueKind.String => element.TryGetDateTime(out DateTime dt) ? dt : element.GetString(),
        JsonValueKind.Number => element.TryGetInt32(out int i) ? i :
                                element.TryGetInt64(out long l) ? l :
                                element.GetDouble(),
        JsonValueKind.True => true,
        JsonValueKind.False => false,
        JsonValueKind.Null or JsonValueKind.Undefined => null,
        _ => element.ToString()
      };
    }
    return value;
  }

  public static bool Imatch0(string? str1, string? str2)
  {
    return string.Equals(str1, str2, StringComparison.OrdinalIgnoreCase);
  }
   
  public static bool Imatch(string? mitKeres, params string?[] mikben)
  {
    if (mitKeres is null || mikben is null || mikben.Length == 0)
    {
      return false;
    }
    var keresoHalmaz = new HashSet<string?>(mikben, StringComparer.OrdinalIgnoreCase);
    return keresoHalmaz.Contains(mitKeres);
  }
  static void Log(string uzenet = "", [CallerLineNumber] int sorszam = 0)
  {if (Program.TESZT) Console.WriteLine($"[{sorszam}. sor]: {uzenet}");}
  #pragma warning disable IDE1006
  static void log(string uzenet = "", [CallerLineNumber] int sorszam = 0)
  {if (Program.TESZT) Console.WriteLine($"[{sorszam}. sor]: {uzenet}");}
  #pragma warning restore IDE1006
}