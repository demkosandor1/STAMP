using System;
using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static readonly Dictionary<string, QueryDefinition> _allQueries = BuildQueries();

    private static Dictionary<string, QueryDefinition> BuildQueries()
    {
      var dict = new Dictionary<string, QueryDefinition>(StringComparer.OrdinalIgnoreCase);

      AddRange(dict, Others);
      AddRange(dict, Events);
      AddRange(dict, Workers);
      AddRange(dict, Services);
      AddRange(dict, Clients);
      AddRange(dict, Items);
      AddRange(dict, Users);
      AddRange(dict, Shop);
      return dict;
    }

    private static void AddRange(Dictionary<string, QueryDefinition> target, Dictionary<string, QueryDefinition> source)
    {
      foreach (var kvp in source)
      {
        target[kvp.Key] = kvp.Value;
      }
    }

    public static QueryDefinition? GetQueryByKey(string queryKey)
    {
      if (string.IsNullOrWhiteSpace(queryKey)) return null;
      return _allQueries.TryGetValue(queryKey, out var query) ? query : null;
    }
  }
}
